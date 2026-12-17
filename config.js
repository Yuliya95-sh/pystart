/* Easy Python — настройки сайта.
   endpoint — адрес веб-приложения Google Apps Script (см. teacher/НАСТРОЙКА.md).
   Пока он пустой, журнал выключен: сайт работает как раньше, без входа по имени. */
window.EP_CONFIG = {
  // База данных журнала (Supabase). Ключ publishable — публичный, его можно хранить на сайте.
  supabase: {
    url: "https://kqfjpumsvhyfszxtrltj.supabase.co",
    key: "sb_publishable_ubNxYRPmYShKLxNTyPKo3w_VrHhOYtj",
  },
  // На время перехода действия учеников копируются ещё и в Google-таблицу (false — отключить копию)
  mirrorToGoogle: true,
  // Google Apps Script — прежний журнал (теперь копия и источник для переноса данных)
  endpoint: "https://script.google.com/macros/s/AKfycbziOZiQxO9imJTSfMsZP_zeox49eFIQ9iMKTjOOaN4DFARstVfhRv4xPChGUqcQvZcM/exec",
};
