import { useTranslation } from 'react-i18next';
import { ChangeEvent, useEffect, useRef, useState } from 'react';
import { Box, Button } from '@mui/material';
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined';
import { useGlobals } from '../../hooks/useGlobal';
import { MemberUpdateInput } from '../../../lib/types/member';
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../../lib/sweetAlert';
import MemberService, { getAuthSessionVersion } from '../../service/MemberService';
import { Messages, serverApi } from '../../../lib/config';

export function Settings() {
  const { t } = useTranslation();
  const { authMember, setAuthMember, setProfileImagePreview } = useGlobals();
  const [memberImage, setMemberImage] = useState<string>(authMember?.memberImage ? `${serverApi}/${authMember.memberImage.replace(/^\/+/, '')}` : '/icons/default-user.svg');
  const [memberUpdateInput, setMemberUpdateInput] = useState<MemberUpdateInput>({ memberNick: authMember?.memberNick, memberPhone: authMember?.memberPhone, memberAddress: authMember?.memberAddress, memberDesc: authMember?.memberDesc, memberImage: authMember?.memberImage });
  const previewRef = useRef<string | null>(null);
  const currentMemberRef = useRef(authMember);
  currentMemberRef.current = authMember;
  const mountedRef = useRef(false);
  const pendingRef = useRef(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; setProfileImagePreview?.(null); if (previewRef.current) URL.revokeObjectURL(previewRef.current); };
  }, [setProfileImagePreview]);
  useEffect(() => {
    if (!authMember) return;
    if (previewRef.current) { setProfileImagePreview?.(null); URL.revokeObjectURL(previewRef.current); previewRef.current = null; }
    setMemberImage(authMember.memberImage ? `${serverApi}/${authMember.memberImage.replace(/^\/+/, '')}` : '/icons/default-user.svg');
    setMemberUpdateInput({ memberNick: authMember.memberNick, memberPhone: authMember.memberPhone, memberAddress: authMember.memberAddress, memberDesc: authMember.memberDesc, memberImage: authMember.memberImage });
  }, [authMember, setProfileImagePreview]);

  const memberNickHandler = (e: ChangeEvent<HTMLInputElement>) => { const value = e.target.value; setMemberUpdateInput((previous) => ({ ...previous, memberNick: value })); };
  const memberPhoneHandler = (e: ChangeEvent<HTMLInputElement>) => { const value = e.target.value; setMemberUpdateInput((previous) => ({ ...previous, memberPhone: value })); };
  const memberAddressHandler = (e: ChangeEvent<HTMLInputElement>) => { const value = e.target.value; setMemberUpdateInput((previous) => ({ ...previous, memberAddress: value })); };
  const memberDescriptionHandler = (e: ChangeEvent<HTMLTextAreaElement>) => { const value = e.target.value; setMemberUpdateInput((previous) => ({ ...previous, memberDesc: value })); };
  const handleImageViewer = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/png', 'image/jpg', 'image/jpeg'].includes(file.type)) { sweetErrorHandling(new Error(Messages.error5)).then(); e.target.value = ''; return; }
    setMemberUpdateInput((previous) => ({ ...previous, memberImage: file }));
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = URL.createObjectURL(file);
    setMemberImage(previewRef.current);
    if (authMember) setProfileImagePreview?.({ memberId: authMember._id, url: previewRef.current });
    e.target.value = '';
  };
  const handleSubmitButton = async () => {
    if (pendingRef.current) return;
    if (!authMember) { sweetErrorHandling(new Error('User not found')).then(); return; }
    if (!memberUpdateInput.memberNick?.trim() || !memberUpdateInput.memberPhone?.trim()) { sweetErrorHandling(new Error('Username and phone are required.')).then(); return; }
    const owner = authMember;
    const sessionVersion = getAuthSessionVersion();
    const cachedMember = localStorage.getItem('memberData');
    if (cachedMember) {
      try {
        if (JSON.parse(cachedMember)?._id !== owner._id) throw new Error('Account has changed.');
      } catch { sweetErrorHandling(new Error('Account has changed.')).then(); return; }
    }
    const sessionStillCurrent = () => mountedRef.current && currentMemberRef.current === owner && getAuthSessionVersion() === sessionVersion;
    pendingRef.current = true;
    setSaving(true);
    try {
      const result = await new MemberService().updateMember(memberUpdateInput, { memberId: owner._id, isCurrent: () => sessionStillCurrent() && localStorage.getItem('memberData') === cachedMember });
      if (!sessionStillCurrent()) return;
      const stored = localStorage.getItem('memberData');
      if (!stored || JSON.parse(stored)?._id !== owner._id) return;
      if (previewRef.current) { setProfileImagePreview?.(null); URL.revokeObjectURL(previewRef.current); previewRef.current = null; }
      setMemberImage(result.memberImage ? `${serverApi}/${result.memberImage.replace(/^\/+/, '')}` : '/icons/default-user.svg');
      setMemberUpdateInput({ memberNick: result.memberNick, memberPhone: result.memberPhone, memberAddress: result.memberAddress, memberDesc: result.memberDesc, memberImage: result.memberImage });
      setAuthMember(result);
      await sweetTopSmallSuccessAlert(t('success.modified'), 800);
    } catch (err) { if (sessionStillCurrent()) sweetErrorHandling(err).then(); }
    finally { pendingRef.current = false; if (mountedRef.current) setSaving(false); }
  };
  return <Box className="settings"><Box className="member-media-frame"><img src={memberImage} className="mb-image" alt={t('member.profile')} /><div className="media-change-box"><span>{t('member.upload_image')}</span><p>{t('member.jpg_jpeg_png_formats_only')}</p><div className="up-del-box"><Button component="label" startIcon={<CloudUploadOutlinedIcon />}>{t('member.choose_image')}<input className="profile-file-input" type="file" disabled={saving} aria-label={t('member.upload_profile_image')} accept="image/png,image/jpeg,.jpg,.jpeg" onChange={handleImageViewer} /></Button></div></div></Box>
    <Box className="input-frame"><div className="long-input"><label className="spec-label" htmlFor="member-nick">{t('member.username')}</label><input id="member-nick" disabled={saving} className="spec-input mb-nick" name="memberNick" value={memberUpdateInput.memberNick ?? ''} onChange={memberNickHandler} /></div></Box>
    <Box className="input-frame"><div className="short-input"><label className="spec-label" htmlFor="member-phone">{t('member.phone')}</label><input id="member-phone" disabled={saving} className="spec-input mb-phone" type="tel" name="memberPhone" value={memberUpdateInput.memberPhone ?? ''} onChange={memberPhoneHandler} /></div><div className="short-input"><label className="spec-label" htmlFor="member-address">{t('member.address')}</label><input id="member-address" disabled={saving} className="spec-input mb-address" name="memberAddress" value={memberUpdateInput.memberAddress ?? ''} onChange={memberAddressHandler} /></div></Box>
    <Box className="input-frame"><div className="long-input"><label className="spec-label" htmlFor="member-desc">{t('member.description')}</label><textarea id="member-desc" disabled={saving} className="spec-textarea mb-description" name="memberDesc" value={memberUpdateInput.memberDesc ?? ''} onChange={memberDescriptionHandler} /></div></Box>
    <Box className="save-box"><Button variant="contained" disabled={saving} onClick={handleSubmitButton}>{t('member.save_changes')}</Button></Box>
  </Box>;
}
