import { LandingHeader } from "@/components/LandingHeader";
import { LandingHero } from "@/components/LandingHero";
import { LandingFeatures } from "@/components/LandingFeatures";
import { LandingHowItWorks } from "@/components/LandingHowItWorks";
import { LandingStats } from "@/components/LandingStats";
import { LandingCTA } from "@/components/LandingCTA";
import { LandingFooter } from "@/components/LandingFooter";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      <LandingHeader />
      <main className="flex-1">
        <LandingHero />
        <LandingStats />
        <LandingFeatures />
        <LandingHowItWorks />
        <LandingCTA />
      </main>
      <LandingFooter />
    </div>
  );
}







// import { LandingHeader } from "@/components/LandingHeader";
// import { LandingHero } from "@/components/LandingHero";
// import { LandingFeatures } from "@/components/LandingFeatures";
// import { LandingHowItWorks } from "@/components/LandingHowItWorks";
// import { LandingStats } from "@/components/LandingStats";
// import { LandingCTA } from "@/components/LandingCTA";
// import { LandingFooter } from "@/components/LandingFooter";
// import { useEffect, useState } from "react";

// export default function Home() {
//   const [isLoggedIn, setIsLoggedIn] = useState(false);

//   useEffect(() => {
//     // Check if user is logged in
//     const user = localStorage.getItem("LoggedInUser");
//     setIsLoggedIn(!!user);
//   }, []);

//   return (
//     <div className="min-h-screen flex flex-col">
//       <LandingHeader />
//       <main className="flex-1">
//         {/* Pass the status to the Hero */}
//         <LandingHero isLoggedIn={isLoggedIn} />
//         <LandingStats />
//         <LandingFeatures />
//         <LandingHowItWorks />
//         {/* You should also hide the CTA section if they are already logged in */}
//         {!isLoggedIn && <LandingCTA />}
//       </main>
//       <LandingFooter />
//     </div>
//   );
// }