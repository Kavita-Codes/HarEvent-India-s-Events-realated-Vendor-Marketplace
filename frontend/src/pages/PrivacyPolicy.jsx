import { ArrowLeft, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function PrivacyPolicy() {
  const navigate = useNavigate();

  function handleBack() {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFAFC] font-poppins text-[#30232B]">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={handleBack}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[#78646E] transition hover:text-[#D4145A] sm:text-sm"
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <div className="rounded-2xl border border-[#F1DDE5] bg-white p-6 shadow-sm sm:p-10">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#FFF1F5] text-[#D4145A]">
              <ShieldCheck size={20} />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#D4145A]">
                HarEvent Legal
              </p>
              <h1 className="font-playfair text-2xl font-bold text-[#30232B] sm:text-3xl">
                Privacy Policy
              </h1>
            </div>
          </div>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#5C4953]">
            <p>
              HarEvent values your privacy and is committed to protecting the
              personal information you share with us while registering or
              exploring event services on our platform.
            </p>

            <section>
              <h2 className="text-base font-semibold text-[#30232B]">
                1. Information We Collect
              </h2>
              <p className="mt-1.5">
                When you create a customer or vendor account, we collect basic
                contact details such as your full name, email address, phone
                number, and relevant event or business information to help you
                connect with event professionals.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#30232B]">
                2. How We Use Your Information
              </h2>
              <p className="mt-1.5">
                Your details are used to verify your account, manage enquiries,
                improve our vendor discovery experience, and communicate
                important updates regarding your bookings or requests.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#30232B]">
                3. Data Protection &amp; Updates
              </h2>
              <p className="mt-1.5">
                We take appropriate measures to safeguard your information. Our
                complete Privacy Policy documentation is currently being
                finalized and will be updated here shortly.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default PrivacyPolicy;
