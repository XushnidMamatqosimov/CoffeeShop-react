import axios from "axios";
import { serverApi } from "../../lib/config";
import { LoginInput, Member, MemberInput, MemberUpdateInput } from "../../lib/types/member";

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

class MemberService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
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
      return storeMember(result.data.member);
    } catch (err) {
      logFailure("signup", err);
      throw err;
    }
  }

  public async login(input: LoginInput): Promise<Member> {
    try {
      const result = await axios.post<{ member: Member }>(`${this.path}/member/login`, input, { withCredentials: true });
      return storeMember(result.data.member);
    } catch (err) {
      logFailure("login", err);
      throw err;
    }
  }

  public async logout(): Promise<boolean> {
    try {
      const result = await axios.post<{ logout: boolean }>(`${this.path}/member/logout`, {}, { withCredentials: true });
      localStorage.removeItem("memberData");
      return result.data.logout;
    } catch (err) {
      logFailure("logout", err);
      throw err;
    }
  }

  public async updateMember(input: MemberUpdateInput): Promise<Member> {
    try {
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
      if (!member?._id) throw new Error("The server did not return valid member data.");
      return storeMember(member);
    } catch (err) {
      logFailure("updateMember", err);
      throw err;
    }
  }
}

export default MemberService;
