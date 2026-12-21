import { createContext, useContext } from "react";
import { Member } from "../../lib/types/member";

export interface ProfileImagePreview { memberId: string; url: string }

interface GlobalInterface {
  authMember: Member | null;
  authLoading?: boolean;
  setAuthMember: (member: Member | null) => void;
  profileImagePreview?: ProfileImagePreview | null;
  setProfileImagePreview?: (preview: ProfileImagePreview | null) => void;
  orderBuilder: Date;
  setOrderBuilder: (input: Date) => void;
}

export const GlobalContext = createContext<GlobalInterface | undefined>(undefined);

export const useGlobals = () => {
  const context = useContext(GlobalContext);
  if (context === undefined) throw new Error("useGlobals within Provider");
  return context;
};
