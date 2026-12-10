import { useGlobals } from '../../hooks/useGlobal';

export default function MemberPage() {
  const { authMember } = useGlobals();
  if (!authMember) return null;
  return (
    <main className="account-page">
      <p className="eyebrow"><span aria-hidden="true" /> MENING HISOBIM</p>
      <h1>Mening profilim</h1>
      <div className="account-card profile-card">
        <div><span>Foydalanuvchi nomi</span><strong>{authMember.memberNick}</strong></div>
        <div><span>Telefon raqami</span><strong>{authMember.memberPhone}</strong></div>
        {authMember.memberAddress && <div><span>Manzil</span><strong>{authMember.memberAddress}</strong></div>}
      </div>
    </main>
  );
}
