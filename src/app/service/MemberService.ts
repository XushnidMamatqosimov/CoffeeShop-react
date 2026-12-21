import axios from "axios";
import { serverApi } from "../../lib/config";
import { LoginInput, Member, MemberInput, MemberUpdateInput } from "../../lib/types/member";

let authSessionVersion = 0;
const pendingMemberDetails = new Map<number, Promise<Member>>();
export function getAuthSessionVersion(): number { return authSessionVersion; }
export function invalidateAuthSession(): void { authSessionVersion += 1; }

function storeMember(member: Member): Member {
  const safeMember: Member & { accessToken?: unknown } = { ...member };
  delete safeMember.memberPassword;
  delete safeMember.accessToken;
  localStorage.setItem("memberData", JSON.stringify(safeMember));
  return safeMember;
}

function logFailure(operation: string, error: unknown): void {
  const status = axios.isAxiosError(error) ? error.response?.status : undefined;
  console.error(`${operation} failed`, status ?? "request error");
}

interface MemberUpdateSession {
  memberId: string;
  isCurrent: () => boolean;
}

class MemberService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public getMemberDetails(): Promise<Member> {
    const version = getAuthSessionVersion();
    const pending = pendingMemberDetails.get(version);
    if (pending) return pending;
    const request = axios.get<Member>(`${this.path}/member/detail`, { withCredentials: true })
      .then(result => result.data)
      .finally(() => { if (pendingMemberDetails.get(version) === request) pendingMemberDetails.delete(version); });
    pendingMemberDetails.set(version, request);
    return request;
  }

  public async getTopUsers(): Promise<Member[]> {
    try {
      const users = await axios.get<Member[]>(`${this.path}/member/top-users`);
      return users.data;
    } catch (err) {
      logFailure("getTopUsers", err);
      throw err;
    }
  }

  public async getCoffeeShop(): Promise<Member> {
    try {
      const result = await axios.get<Member>(`${this.path}/member/coffeeshop`);
      return result.data;
    } catch (err) {
      logFailure("getCoffeeShop", err);
      throw err;
    }
  }

  public async signup(input: MemberInput): Promise<Member> {
    try {
      const result = await axios.post<{ member: Member }>(`${this.path}/member/signup`, input, { withCredentials: true });
      authSessionVersion += 1;
      return storeMember(result.data.member);
    } catch (err) {
      logFailure("signup", err);
      throw err;
    }
  }

  public async login(input: LoginInput): Promise<Member> {
    try {
      const result = await axios.post<{ member: Member }>(`${this.path}/member/login`, input, { withCredentials: true });
      authSessionVersion += 1;
      return storeMember(result.data.member);
    } catch (err) {
      logFailure("login", err);
      throw err;
    }
  }

  public async logout(): Promise<boolean> {
    try {
      const result = await axios.post<{ logout: boolean }>(`${this.path}/member/logout`, {}, { withCredentials: true });
      if (result.data.logout) { authSessionVersion += 1; localStorage.removeItem("memberData"); }
      return result.data.logout;
    } catch (err) {
      logFailure("logout", err);
      throw err;
    }
  }

  public async updateMember(input: MemberUpdateInput, session?: MemberUpdateSession): Promise<Member> {
    try {
      if (session && !session.isCurrent()) throw new Error("Session has changed.");
      const formData = new FormData();
      formData.append("memberNick", input.memberNick || "");
      formData.append("memberPhone", input.memberPhone || "");
      formData.append("memberAddress", input.memberAddress || "");
      formData.append("memberDesc", input.memberDesc || "");
      const image = input.memberImage;
      if (image instanceof File) formData.append("memberImage", image);
      else formData.append("memberImage", image || "");

      const result = await axios<Member>(`${this.path}/member/update`, {
        method: "POST",
        data: formData,
        withCredentials: true,
      });
      const member = result.data;
      if (typeof member?._id !== "string" || !member._id || typeof member.memberNick !== "string" || !member.memberNick.trim() || typeof member.memberPhone !== "string" || !member.memberPhone.trim()) throw new Error("The server did not return valid member data.");
      if (member.memberImage != null && (typeof member.memberImage !== "string" || member.memberImage.startsWith("blob:"))) throw new Error("The server did not return a valid member image.");
      if (session && (member._id !== session.memberId || !session.isCurrent())) throw new Error("The member or session has changed.");
      return storeMember(member);
    } catch (err) {
      logFailure("updateMember", err);
      throw err;
    }
  }
}

export default MemberService;
