import { useForm } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "../../hooks/hooks";
import { login } from "./authSlice";
import type { LoginFormValues } from "../../types";

const LoginForm = () => {
  const { status, error } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    mode: "onTouched",
  });

  function onSubmit(data: LoginFormValues) {
    dispatch(login(data));
  }

  const isLoading = status === "loading";

  return (
    <div className="app">
      <h1>Вход</h1>
      <form className="auth-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="form-group">
          <input
            className="form-input"
            placeholder="Введите почту"
            {...register("email", {
              required: "Поле обязательно для заполнения",
              pattern: {
                value: /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,4}$/,
                message: "Введите корректный email",
              },
            })}
          />
          {errors.email && <p className="error-text">{errors.email.message}</p>}
        </div>

        <div className="form-group">
          <input
            className="form-input"
            type="password"
            placeholder="Пароль"
            {...register("password", {
              required: "Укажите пароль",
              minLength: {
                value: 6,
                message: "Минимум 6 символов",
              },
            })}
          />
          {errors.password && (
            <p className="error-text">{errors.password.message}</p>
          )}
        </div>

        <button type="submit" className="btn btn-primary" disabled={isLoading}>
          Войти
        </button>
      </form>

      {isLoading && <p className="auth-status">Отправка...</p>}
      {error && <p className="error-text">{error}</p>}
    </div>
  );
};

export default LoginForm;
