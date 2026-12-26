import { useState } from "react";
import { Link } from "react-router-dom";

const plans = [
  {
    name: "Free Plan",
    price: "₹0",
    description: "Get started and explore MeriJodi.",
    chatCredits: 1,
    interests: 3,
  },
  {
    name: "Starter Plan",
    price: "₹149",
    description: "A little more room to make meaningful connections.",
    chatCredits: 3,
    interests: 10,
  },
  {
    name: "Growth Plan",
    price: "₹349",
    description: "More opportunities to connect with compatible matches.",
    chatCredits: 8,
    interests: 20,
    popular: true,
  },
  {
    name: "Premium Plan",
    price: "₹699",
    description: "More credits and interests for your search.",
    chatCredits: 15,
    interests: 40,
  },
];

const PricingPlans = () => {
  const [hoveredPlan, setHoveredPlan] = useState(null);

  return (
  <section id="plans" className="bg-[#F8F5F4] px-4 py-16 font-pricing sm:px-6 lg:px-8">
    <div className="mx-auto max-w-6xl">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <h2 className="text-3xl font-bold text-gray-900 sm:text-4xl">
          Choose the Plan That&apos;s Right for You
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-gray-600 sm:text-base">
          Find meaningful connections with flexible plans designed for every stage of your matchmaking journey.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4 lg:items-stretch">
        {plans.map((plan) => {
          const isHighlighted = hoveredPlan === plan.name || (plan.popular && hoveredPlan === null);
          return (
          <article
            key={plan.name}
            onMouseEnter={() => setHoveredPlan(plan.name)}
            onMouseLeave={() => setHoveredPlan(null)}
            className={`relative flex flex-col rounded-2xl border p-6 shadow-sm transition-all duration-300 ${
              isHighlighted
                ? "-translate-y-3 border-[#842029] bg-[#842029] text-white shadow-xl"
                : "border-[#F0E6E5] bg-white text-gray-900"
            }`}
          >
            {plan.popular && (
              <span className="mb-4 self-end rounded-full bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-[#842029]">
                Most popular
              </span>
            )}
            {!plan.popular && <div className="mb-4 h-[26px]" />}
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold">{plan.price}</span>
              <span className={isHighlighted ? "text-white/75" : "text-gray-500"}>/ plan</span>
            </div>
            <h3 className="mt-3 text-xl font-semibold">{plan.name}</h3>
            <p className={`mt-2 min-h-12 text-sm ${isHighlighted ? "text-white/80" : "text-gray-500"}`}>
              {plan.description}
            </p>
            <div className={`my-5 border-t ${isHighlighted ? "border-white/30" : "border-gray-100"}`} />
            <ul className="space-y-3 text-sm">
              <li>✓ {plan.chatCredits} chat {plan.chatCredits === 1 ? "credit" : "credits"}</li>
              <li>✓ {plan.interests} interest requests</li>
            </ul>
            <Link
              to="/register"
              className={`mt-7 rounded-full px-4 py-3 text-center text-sm font-semibold transition-colors ${
                isHighlighted
                  ? "bg-[#ED5463] text-white hover:bg-[#ff7180]"
                  : "border border-[#B7A7B5] text-[#51465F] hover:border-[#ED5463] hover:bg-[#ED5463] hover:text-white"
              }`}
            >
              {plan.name === "Free Plan" ? "Get Started" : "Choose Plan"}
            </Link>
          </article>
          );
        })}
      </div>
      <p className="mt-6 text-center text-xs text-gray-500">
        You can send one interest request every 24 hours.
      </p>
    </div>
  </section>
  );
};

export default PricingPlans;
