import Swal from "sweetalert2";
import i18n from './i18n';

const errorKeys: Record<string, string> = {
  'Please sign in to place an order.': 'errors.login_required',
  'Your order could not be placed. Please check availability and try again.': 'errors.order_failed',
  'Only image jpeg, jpg, png allowed': 'errors.image_type',
  'Username and phone are required.': 'errors.required_profile',
  'Account has changed.': 'errors.account_changed',
  'Password is wrong': 'errors.wrong_password',
  'No member find with this nickname': 'errors.no_member',
  'You have been blocked by CoffeeShop!!!': 'errors.blocked',
  'Your are using already used phone or nickname': 'errors.used',
  'Used NickName': 'errors.used',
  'Invalid request input': 'errors.invalid',
  'No data is found!': 'errors.not_found',
  'You are not authenticated, Please login first': 'errors.login_required',
};

export const sweetErrorHandling = async (err: any) => {
  const error = err.response?.data ?? err;
  const message = i18n.t(errorKeys[error?.message] || 'errors.generic');

  await Swal.fire({
    icon: "error",
    text: message,
    showConfirmButton: false,
  });
};

export const sweetTopSuccessAlert = async (
  msg: string,
  duration: number = 2000
) => {
  await Swal.fire({
    position: "top-end",
    icon: "success",
    title: msg,
    showConfirmButton: false,
    timer: duration,
  });
};

export const sweetTopSmallSuccessAlert = async (
  msg: string,
  duration: number = 2000
) => {
  const Toast = Swal.mixin({
    toast: true,
    position: "top-end",
    showConfirmButton: false,
    timer: duration,
    timerProgressBar: true,
  });

  Toast.fire({
    icon: "success",
    title: msg,
  }).then();
};

export const sweetFailureProvider = (
  msg: string,
  show_button: boolean = false,
  forward_url: string = ""
) => {
  Swal.fire({
    icon: "error",
    title: msg,
    showConfirmButton: show_button,
    confirmButtonText: "OK",
  }).then(() => {
    if (forward_url !== "") {
      window.location.replace(forward_url);
    }
  });
};
