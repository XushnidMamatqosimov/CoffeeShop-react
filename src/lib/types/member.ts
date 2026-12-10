import { MemberStatus, MemberType } from "../enums/memberTypeEnum";

export interface Member {
  _id: string;
  memberNick: string;
  memberPhone: string;
  memberPassword?: string;
  memberType: MemberType;
  memberStatus: MemberStatus;
  memberAddress: string;
  memberDesc?: string;
  memberImage?: string;
  memberPoints: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface MemberInput {
  memberNick: string;
  memberPhone: string;
  memberPassword: string;
  memberType?: MemberType;
  memberStatus?: MemberStatus;
  memberAddress?: string;
  memberDesc?: string;
  memberImage?: string;
  memberPoints?: number;
}

export interface MemberUpdateInput {
  memberNick?: string;
  memberPhone?: string;
  memberPassword?: string;
  memberAddress?: string;
  memberDesc?: string;
  memberImage?: string | File;
}

export interface LoginInput {
  memberNick: string;
  memberPassword: string;
}
