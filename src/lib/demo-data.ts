import type { LeadInput } from "@/lib/types/lead";

/**
 * Demo leads seeded when localStorage has no leads. Scores come from `createLeadFromInput` — never hardcoded.
 */
export function buildDemoLeadInputs(): LeadInput[] {
  return [
    {
      name: "Marcus Hill",
      phone: "(555) 201-0100",
      email: "marcus.h@example.com",
      vehicle: "2021 Chevy Tahoe",
      serviceType: "Full Detail",
      condition: "Pet Hair, Stains/Odor",
      location: "Brandon, FL",
      preferredDate: undefined,
      timeline: "This Week",
      notes: "Need cabin freshened before family road trip.",
      source: "Chat Agent",
      pipelineStatus: "New",
    },
    {
      name: "Tanya Rivers",
      phone: "(555) 201-0101",
      email: "tanya.rivers@example.com",
      vehicle: "2019 Honda Accord",
      serviceType: "Interior Reset",
      condition: "Moderate",
      location: "Riverview, FL",
      timeline: "Tomorrow",
      notes: "Work from home most days—quiet arrival preferred.",
      source: "Quote Form",
      pipelineStatus: "Contacted",
    },
    {
      name: "Chris Brown",
      phone: "(555) 201-0102",
      vehicle: "2020 Toyota Camry",
      serviceType: "Express Detail",
      condition: "Light",
      location: "Tampa, FL",
      timeline: "Next Week",
      source: "Quote Form",
      pipelineStatus: "Quoted",
    },
    {
      name: "Daniel Perez",
      phone: "(727) 555-0103",
      vehicle: "2022 Ford F-150",
      serviceType: "Full Detail",
      condition: "Heavy",
      location: "Clearwater, FL",
      timeline: "Today",
      notes: "Truck used for work—mud in floor mats.",
      source: "Missed Call",
      pipelineStatus: "New",
    },
    {
      name: "Alisha Grant",
      phone: "(727) 555-0104",
      vehicle: "2018 Nissan Rogue",
      serviceType: "Not Sure",
      condition: "Moderate",
      location: "St. Petersburg, FL",
      timeline: "Just Checking",
      notes: "Comparing a couple detailers in the area.",
      source: "Chat Agent",
      pipelineStatus: "New",
    },
  ];
}
