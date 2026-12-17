/* ============================================================
   بيرل سمايل · أرقام واتساب في مكان واحد
   غيّر الرقم هنا بس. كل أزرار الواتساب في الموقع بتقرأ من هنا.
   الرقم بصيغة دولية من غير + ومن غير مسافات: 20xxxxxxxxxx
   ============================================================ */
window.PEARL_NUMBERS = {
  general: "201104195812",   /* رقم العيادة العام — بيستخدم لو مفيش دكتور محدد */
  sara:    "201203395909",   /* د. سارة عبد الرحمن */
  karim:   "201104195812",   /* د. كريم فؤاد */
  mona:    "201203395909"    /* أ. منى سعيد (الاستقبال) */
};

window.PEARL_DEFAULT_MSG = "أهلاً، عايز أحجز ميعاد في عيادة بيرل سمايل.";

window.pearlWa = function (key, text) {
  var n = window.PEARL_NUMBERS || {};
  var num = n[key] || n.general || "201104195812";
  var msg = text || window.PEARL_DEFAULT_MSG;
  return "https://wa.me/" + num + "?text=" + encodeURIComponent(msg);
};

/* بيملا أي لينك عليه data-wa="sara" و data-wa-msg="نص الرسالة" */
(function () {
  function fill() {
    var links = document.querySelectorAll("[data-wa]");
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      a.setAttribute("href", window.pearlWa(a.getAttribute("data-wa"), a.getAttribute("data-wa-msg")));
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", fill);
  } else { fill(); }
})();
