"use client";

import Container from "@/app/components/Container";
import FormField from "@/app/components/ui/Formfield";
import SmartNavbar from "@/app/components/ui/Navbar";
import { FieldForm } from "@/app/lib/type";
import { useEffect, useState } from "react";
import { useParams, useSearchParams } from "next/navigation";
import Cookies from "js-cookie";
import axios from "axios";
import { BaseUrl } from "@/app/components/Baseurl";
import toast from "react-hot-toast";
import { CallApi } from "@/app/lib/utilits";
import { ApiResponse, Product } from "@/app/lib/type";

export default function Paymen() {
      const [pay, setpay] = useState<Record<string, any>>({});
      const [productDetails, setProductDetails] = useState<Product | null>(null);
      const params = useParams();
  const searchParams = useSearchParams();
  const token = Cookies.get("token");
  const orderId = searchParams.get("orderId");
  const quantity = searchParams.get("quantity");
  const productName = searchParams.get("productName");
  const productId = params.id;

  useEffect(() => {
    const getProductDetails = async () => {
      try {
        if (productId) {
          const url = `${BaseUrl}products/${productId}`;
          const res: ApiResponse<Product> = await CallApi("get", url);
          setProductDetails(res.data);
        }
      } catch (error) {
        console.error("Error fetching product details:", error);
      }
    };
    getProductDetails();
  }, [productId]);

    const fields: FieldForm[] = [
      {
        label: "رقم البطاقة",
        name: "number",
        type: "text",
        requierd: true,
        placeholder: "1234 5678 9012 3456",
        maxLength: 19,
        inputMode: "numeric",
    
      },
      {
        label: "الاسم على البطاقة",
        name: "name",
        type: "text",
        requierd: true,
        placeholder: "محمد علي",
      },
      {
        label: " شهر الانتهاء " ,
        name: "month",
        type: "text",
        requierd: true,
        placeholder: "MM",
        maxLength: 5,
      },
      {
        label: "سنه الانتهاء",
        name: "year",
        type: "text",
        requierd: true,
        placeholder: "2030",
      },
      {
        label: "CVC",
        name: "cvc",
        type: "password",
        requierd: true,
        placeholder:"123",
        maxLength: 4,
      },
        {
        label: "email",
        name: "email",
        type: "email",
        requierd: true,
        placeholder: "XXXX@gmail.com",
      },
      
    ];

    const handelsupmit = async (e: React.FormEvent) => {
  e.preventDefault();

  const amount = Number(quantity)*1000;

  if (!token) {
    console.error("❌ لا يوجد توكن");
    return;
  }

  try {
    const payload = {
      ...pay,       
      amount,       
      orderId,      
      customerId: token, 
    };

    

    const res = await axios.post(`${BaseUrl}payment/pay`, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    toast.success("Payment is Successful");

  } catch (error: any) {
    console.error("❌ Payment error:", error.response?.data || error.message);
    toast.error(" Payment error");
  }
};

  return (
    <Container>
        <section className="pb-20 md:pb-20">
        <SmartNavbar/>
        </section>
        
        {/* Product Details Section */}
        {productDetails && (
          <section className="product-summary p-6 max-w-md mx-auto bg-gradient-to-r from-purple-50 to-blue-50 rounded-2xl shadow-lg space-y-4 text-black border border-purple-200 mb-6">
            <h2 className="text-2xl font-bold text-center text-purple-800"> تفاصيل المنتج</h2>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-600">اسم المنتج:</span>
                <span className="text-gray-800">{productDetails.title}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-600">السعر الواحد:</span>
                <span className="text-green-700 font-bold">{productDetails.price} ريال</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-600">الكمية:</span>
                <span className="text-gray-800">{Math.round(Number(quantity) / productDetails.price)}</span>
              </div>
              
              <div className="border-t border-purple-200 pt-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-lg text-gray-700">المبلغ الإجمالي:</span>
                  <span className="text-xl font-bold text-green-700">{quantity} ريال</span>
                </div>
              </div>
            </div>
          </section>
        )}
        
      <section className="payment p-6 max-w-md mx-auto bg-white rounded-2xl shadow-md space-y-6 text-black border-[1px] border-purple-300 ">
        <h2 className="text-2xl font-semibold text-center ">معلومات الدفع</h2>

        <form className="space-y-4">
            <FormField fields={fields} data={pay} onChange={setpay} />

          {/* Submit Button */}
          <button
            type="submit"
            name="verify"
            onClick={handelsupmit}
            className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition"
          >
            ادفع الآن
          </button>
        </form>
      </section>
    </Container>
  );
}
