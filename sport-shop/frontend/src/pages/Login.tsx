import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import api from "../api/api";

function Login() {
const navigate = useNavigate();

const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");
const [success, setSuccess] = useState("");

async function handleSubmit(event: FormEvent<HTMLFormElement>) {
event.preventDefault();

setError("");
setSuccess("");

const normalizedEmail = email.trim().toLowerCase();

if (!normalizedEmail || !password) {
  setError("لطفاً ایمیل و رمز عبور را وارد کنید.");
  return;
}

try {
  setLoading(true);

  const response = await api.post("/auth/login", {
    email: normalizedEmail,
    password,
  });

  const data = response.data?.data;
  const accessToken = data?.accessToken;
  const user = data?.user;

  if (!accessToken || !user) {
    console.error("Login response format is invalid:", response.data);
    setError("پاسخ سرور معتبر نیست. لطفاً خطای Console را بررسی کنید.");
    return;
  }

  localStorage.setItem("sport-shop-access-token", accessToken);
  localStorage.setItem("sport-shop-user", JSON.stringify(user));

  setSuccess("ورود با موفقیت انجام شد.");

  setTimeout(() => {
    navigate("/");
  }, 1000);
} catch (err: unknown) {
  let message = "ورود انجام نشد. لطفاً دوباره تلاش کنید.";

  if (axios.isAxiosError(err)) {
    console.error("Login error:", {
      status: err.response?.status,
      data: err.response?.data,
      message: err.message,
    });

    const serverMessage = err.response?.data?.message;

    if (typeof serverMessage === "string" && serverMessage.trim()) {
      message = serverMessage;
    } else if (!err.response) {
      message =
        "ارتباط با سرور برقرار نشد. لطفاً بک‌اند را اجرا و پورت آن را بررسی کنید.";
    } else {
      message = `خطای سرور (کد ${err.response.status})`;
    }
  } else {
    console.error("Unexpected login error:", err);

    if (err instanceof Error) {
      message = err.message;
    }
  }

  setError(message);
} finally {
  setLoading(false);
}

}

return (
<div    dir="rtl"    className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-10"  >
<div className="w-full max-w-md bg-white rounded-2xl shadow-lg p-6 sm:p-8">
<div className="text-center mb-8">
<h1 className="text-3xl font-bold text-gray-800">
ورود به حساب
</h1>

      <p className="text-gray-500 mt-2">
        به حساب کاربری SPORT SHOP وارد شوید
      </p>
    </div>

    {error && (
      <div
        role="alert"
        className="mb-5 rounded-lg bg-red-50 border border-red-200 text-red-600 px-4 py-3 text-sm"
      >
        {error}
      </div>
    )}

    {success && (
      <div
        role="status"
        className="mb-5 rounded-lg bg-green-50 border border-green-200 text-green-600 px-4 py-3 text-sm"
      >
        {success}
      </div>
    )}

    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          ایمیل
        </label>

        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="example@email.com"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="block text-sm font-medium text-gray-700 mb-2"
        >
          رمز عبور
        </label>

        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="رمز عبور"
          className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-3 transition"
      >
        {loading ? "در حال ورود..." : "ورود"}
      </button>
    </form>

    <div className="text-center mt-6 text-sm text-gray-600">
      حساب کاربری ندارید؟

      <Link
        to="/register"
        className="text-blue-600 hover:text-blue-700 font-bold mr-2"
      >
        ثبت‌نام کنید
      </Link>
    </div>
  </div>
</div>

);
}

export default Login;