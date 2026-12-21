import { useTranslation } from 'react-i18next';
import { FormEvent, useEffect, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField, IconButton, InputAdornment } from '@mui/material';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import MemberService from '../../service/MemberService';
import { useGlobals } from '../../hooks/useGlobal';
import { sweetErrorHandling } from '../../../lib/sweetAlert';

interface AuthenticationModalProps {
  signupOpen: boolean;
  loginOpen: boolean;
  handleSignupClose: () => void;
  handleLoginClose: () => void;
  switchMode: (signup: boolean) => void;
}

export default function AuthenticationModal({ signupOpen, loginOpen, handleSignupClose, handleLoginClose, switchMode }: AuthenticationModalProps) {
  const { t } = useTranslation();
  const { setAuthMember } = useGlobals();
  const [memberNick, setMemberNick] = useState('');
  const [memberPhone, setMemberPhone] = useState('');
  const [memberPassword, setMemberPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!signupOpen && !loginOpen) { setMemberNick(''); setMemberPhone(''); setMemberPassword(''); setError(''); setShowPassword(false); }
  }, [signupOpen, loginOpen]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>, signup: boolean) {
    event.preventDefault();
    if (!memberNick.trim() || !memberPassword.trim() || (signup && !memberPhone.trim())) {
      setError('validation.required');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const service = new MemberService();
      const credentials = { memberNick: memberNick.trim(), memberPassword };
      const member = signup ? await service.signup({ ...credentials, memberPhone: memberPhone.trim() }) : await service.login(credentials);
      setAuthMember(member);
      setMemberPassword('');
      if (signup) handleSignupClose(); else handleLoginClose();
    } catch (err) {
      if (signup) handleSignupClose(); else handleLoginClose();
      sweetErrorHandling(err).then();
    } finally {
      setLoading(false);
    }
  }

  function dialog(signup: boolean) {
    const id = signup ? 'signup' : 'login';
    const close = signup ? handleSignupClose : handleLoginClose;
    return <Dialog open={signup ? signupOpen : loginOpen} onClose={loading ? undefined : close} fullWidth maxWidth="sm" PaperProps={{ sx: { maxWidth: 440 } }} aria-labelledby={`${id}-title`}>
      <div className="auth-modal__layout"><div className="auth-modal__form"><img className="auth-logo" src="/img/coffeeshop-logo.svg" alt="CoffeeShop" />
      <DialogTitle id={`${id}-title`}>{signup ? t('authentication.sign_up') : t('authentication.sign_in')}</DialogTitle>
      <form onSubmit={(event) => handleSubmit(event, signup)}>
        <DialogContent className="auth-dialog__content">
          <p className="auth-dialog__intro">{signup ? t('authentication.create_your_coffeeshop_account') : t('authentication.welcome_back_to_coffeeshop')}</p>
          {error && <Alert severity="error" role="alert">{t(error)}</Alert>}
          <TextField id={`${id}-username`} autoFocus fullWidth required label={t('authentication.username')} value={memberNick} onChange={(event) => setMemberNick(event.target.value)} autoComplete="username" />
          {signup && <TextField id="signup-phone" fullWidth required label={t('authentication.phone_number')} type="tel" value={memberPhone} onChange={(event) => setMemberPhone(event.target.value)} autoComplete="tel" />}
          <TextField id={`${id}-password`} fullWidth required label={t('authentication.password')} type={showPassword ? "text" : "password"} InputProps={{ endAdornment: <InputAdornment position="end"><IconButton aria-label={showPassword ? t('authentication.hide_password') : t('authentication.show_password')} onClick={() => setShowPassword(!showPassword)} edge="end">{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment> }} value={memberPassword} onChange={(event) => setMemberPassword(event.target.value)} autoComplete={signup ? 'new-password' : 'current-password'} />
        </DialogContent>
        <DialogActions className="auth-dialog__actions"><Button type="submit" variant="contained" fullWidth disabled={loading}>{loading ? t('authentication.please_wait') : signup ? t('authentication.sign_up') : t('authentication.sign_in')}</Button><Button type="button" onClick={close} disabled={loading}>{t('authentication.close')}</Button></DialogActions><p className="auth-switch">{signup ? t('authentication.already_have_an_account') : t('authentication.new_to_coffeeshop')} <button type="button" onClick={() => { setShowPassword(false); setError(''); switchMode(!signup); }} disabled={loading}>{signup ? t('authentication.sign_in') : t('authentication.sign_up')}</button></p>
      </form>
      </div></div>
    </Dialog>;
  }
  return <>{dialog(true)}{dialog(false)}</>;
}
