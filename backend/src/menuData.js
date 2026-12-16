// داده‌های اولیه منو (همان نمونه‌ای که در فرانت بود)
const categories = ["قهوه گرم", "نوشیدنی سرد", "چای و دمنوش", "دسر"];

const items = [
  { name: "اسپرسو", category: "قهوه گرم", price: 85000, description: "قهوه‌ای غلیظ با عطر و طعم ماندگار.", image: "https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?auto=format&fit=crop&w=900&q=80" },
  { name: "کاپوچینو", category: "قهوه گرم", price: 125000, description: "ترکیب اسپرسو، شیر بخار داده‌شده و فوم لطیف.", image: "https://images.unsplash.com/photo-1570968915860-54d5c301fa9f?auto=format&fit=crop&w=900&q=80" },
  { name: "لاته", category: "قهوه گرم", price: 135000, description: "قهوه‌ای ملایم با شیر گرم و بافتی نرم.", image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80" },
  { name: "آیس لاته", category: "نوشیدنی سرد", price: 145000, description: "اسپرسو و شیر خنک، انتخاب روزهای گرم.", image: "https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=900&q=80" },
  { name: "آیس آمریکانو", category: "نوشیدنی سرد", price: 115000, description: "اسپرسو، آب خنک و یخ؛ ساده و پرانرژی.", image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=900&q=80" },
  { name: "چای دارچین", category: "چای و دمنوش", price: 95000, description: "چای خوش‌عطر با چوب دارچین و حس گرم خانه.", image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=80" },
  { name: "چای سبز", category: "چای و دمنوش", price: 90000, description: "دمنوشی سبک و آرامش‌بخش برای هر ساعت روز.", image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=900&q=80" },
  { name: "چیزکیک", category: "دسر", price: 160000, description: "چیزکیک لطیف با بافت خامه‌ای و بیسکویت ترد.", image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80" },
  { name: "براونی شکلاتی", category: "دسر", price: 145000, description: "کیک شکلاتی نرم با طعم عمیق شکلات.", image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80" },
];

module.exports = { categories, items };
