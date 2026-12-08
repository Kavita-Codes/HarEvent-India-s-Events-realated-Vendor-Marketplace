import { ArrowLeft, FileText } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

function Terms() {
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
              <FileText size={20} />
            </span>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#D4145A]">
                HarEvent Legal
              </p>
              <h1 className="font-playfair text-2xl font-bold text-[#30232B] sm:text-3xl">
                Terms &amp; Conditions
              </h1>
            </div>
          </div>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-[#5C4953]">
            <p>
              Welcome to HarEvent. By registering or using our platform, you
              agree to comply with our Terms &amp; Conditions governing customer
              and vendor interactions.
            </p>

            <section>
              <h2 className="text-base font-semibold text-[#30232B]">
                1. Account Registration
              </h2>
              <p className="mt-1.5">
                Users agree to provide accurate registration details and keep
                their account credentials confidential.
              </p>
            </section>

            <section>
              <h2 className="text-base font-semibold text-[#30232B]">
                2. Platform Usage
              </h2>
              <p className="mt-1.5">
                HarEvent connects customers with event vendors and service
                providers. Detailed terms covering bookings, listings, and
                platform policies are currently being finalized and will be
                published here shortly.
              </p>
            </section>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Terms;
