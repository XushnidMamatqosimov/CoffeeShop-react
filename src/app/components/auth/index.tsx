import { FormEvent, useEffect, useState } from 'react';
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from '@mui/material';
import MemberService from '../../service/MemberService';
import { useGlobals } from '../../hooks/useGlobal';
import { sweetErrorHandling } from '../../../lib/sweetAlert';

interface AuthenticationModalProps {
  signupOpen: boolean;
  loginOpen: boolean;
  handleSignupClose: () => void;
  handleLoginClose: () => void;
}

export default function AuthenticationModal({ signupOpen, loginOpen, handleSignupClose, handleLoginClose }: AuthenticationModalProps) {
  const { setAuthMember } = useGlobals();
  const [memberNick, setMemberNick] = useState('');
  const [memberPhone, setMemberPhone] = useState('');
  const [memberPassword, setMemberPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!signupOpen && !loginOpen) { setMemberNick(''); setMemberPhone(''); setMemberPassword(''); setError(''); }
  }, [signupOpen, loginOpen]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>, signup: boolean) {
    event.preventDefault();
    if (!memberNick.trim() || !memberPassword.trim() || (signup && !memberPhone.trim())) {
      setError('Barcha maydonlarni to‘ldiring.');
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
    return <Dialog open={signup ? signupOpen : loginOpen} onClose={loading ? undefined : close} fullWidth maxWidth="sm" aria-labelledby={`${id}-title`}>
      <div className="auth-modal__layout"><div className="auth-modal__image" aria-hidden="true"><img src="/img/latte-pour.jpg" alt="" /></div><div className="auth-modal__form">
      <DialogTitle id={`${id}-title`}>{signup ? 'Ro‘yxatdan o‘tish' : 'Hisobga kirish'}</DialogTitle>
      <form onSubmit={(event) => handleSubmit(event, signup)}>
        <DialogContent className="auth-dialog__content">
          <p className="auth-dialog__intro">{signup ? 'CoffeeShop hisobingizni yarating.' : 'CoffeeShop hisobingizga xush kelibsiz.'}</p>
          {error && <Alert severity="error" role="alert">{error}</Alert>}
          <TextField id={`${id}-username`} autoFocus fullWidth required label="Foydalanuvchi nomi" value={memberNick} onChange={(event) => setMemberNick(event.target.value)} autoComplete="username" />
          {signup && <TextField id="signup-phone" fullWidth required label="Telefon raqami" type="tel" value={memberPhone} onChange={(event) => setMemberPhone(event.target.value)} autoComplete="tel" />}
          <TextField id={`${id}-password`} fullWidth required label="Parol" type="password" value={memberPassword} onChange={(event) => setMemberPassword(event.target.value)} autoComplete={signup ? 'new-password' : 'current-password'} />
        </DialogContent>
        <DialogActions className="auth-dialog__actions"><Button type="submit" variant="contained" fullWidth disabled={loading}>{loading ? 'Kutilmoqda...' : signup ? 'Ro‘yxatdan o‘tish' : 'Kirish'}</Button><Button type="button" onClick={close} disabled={loading}>Yopish</Button></DialogActions>
      </form>
      </div></div>
    </Dialog>;
  }
  return <>{dialog(true)}{dialog(false)}</>;
}
