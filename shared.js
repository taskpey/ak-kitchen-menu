import {initializeApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import * as F from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* ===== Firebase config: Firebase Console > Project settings > Your apps > Web app se paste karein ===== */
export const CONFIG = { apiKey:"AIzaSyDQ-yBFWWgY9n8i4_SJDvB6lKiOBkpQCVw", authDomain:"ak-kitchen.firebaseapp.com", projectId:"ak-kitchen", appId:"1:122075271389:web:b59f4fc262e7468f258b34" };
export const ADMIN_PIN = "1234";          // admin.html ka PIN, badal lein
const NAMES = { ak: "AK Kitchen" };       // naye restaurant ke liye: code: "Restaurant Name"
/* ======================================================================================================= */

export const R = (new URLSearchParams(location.search).get("r") || "ak").toLowerCase().replace(/[^a-z0-9_-]/g, "");
export const NAME = NAMES[R] || R.toUpperCase();
export const db = F.getFirestore(initializeApp(CONFIG));
export const col = n => F.collection(db, "restaurants", R, n);
export const menuRef = () => F.doc(db, "restaurants", R, "meta", "menu");
export { F };

export const DEFAULT_MENU = [
  {name:"Deals", items:[{n:"Zinger Combo (Zinger Burger + Fries + Drink)",p:850,best:true},{n:"Family Deal (2 Burgers + Large Fries + 2 Drinks)",p:1250}]},
  {name:"Burgers", items:[{n:"Zinger Burger",p:550,best:true},{n:"Chicken Burger",p:420},{n:"Beef Burger",p:480},{n:"Double Zinger Burger",p:720},{n:"Chicken Cheese Burger",p:600}]},
  {name:"Shawarma & Rolls", choices:["Chicken Tikka","Fajita","BBQ Chicken"], items:[{n:"Chicken Shawarma",p:280},{n:"Chicken Cheese Shawarma",p:330},{n:"Zinger Roll",p:400},{n:"Chicken Mayo Roll",p:350}]},
  {name:"Pizza", items:[{n:"Small Pizza",p:900},{n:"Medium Pizza",p:1500},{n:"Large Pizza",p:2100}]},
  {name:"Snacks", items:[{n:"French Fries",p:250,best:true},{n:"Masala Fries",p:300},{n:"Chicken Nuggets (6 pcs)",p:450},{n:"Chicken Nuggets (9 pcs)",p:800},{n:"Chicken Wings (6 pcs)",p:500}]},
  {name:"Sandwiches", items:[{n:"Club Sandwich",p:450},{n:"Chicken Grill Sandwich",p:500}]},
  {name:"Drinks", items:[{n:"Soft Drink",p:120},{n:"Mineral Water",p:100},{n:"Mint Margarita",p:250}]}
];
