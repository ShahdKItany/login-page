// التحقق من البيانات وإرسالها للسيرفر
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const message = document.getElementById("message");

  // تحقق من صيغة الإيميل
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    message.textContent = "❌ الرجاء إدخال بريد إلكتروني صحيح";
    message.style.color = "red";
    return;
  }

  // تحقق من طول الباسورد
  if (password.length < 6) {
    message.textContent = "❌ كلمة المرور يجب أن تكون 6 خانات على الأقل";
    message.style.color = "red";
    return;
  }

  // إرسال البيانات للسيرفر
  try {
    const res = await fetch("/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    message.textContent = data.message || (data.success ? "✅ تسجيل الدخول ناجح" : "❌ فشل تسجيل الدخول");
    message.style.color = data.success ? "green" : "red";

    if (data.success && data.redirect) {
      setTimeout(() => window.location.href = data.redirect, 1000);
    }
  } catch (err) {
    console.error("Error:", err);
    message.textContent = "❌ خطأ في الاتصال بالسيرفر";
    message.style.color = "red";
  }
});

// وظيفة لإظهار وإخفاء كلمة المرور
function togglePassword() {
  const passwordInput = document.getElementById("password");
  if (passwordInput.type === "password") {
    passwordInput.type = "text";
  } else {
    passwordInput.type = "password";
  }
}
