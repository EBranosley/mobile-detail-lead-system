export type ServicePackage = {
  id: string;
  name: string;
  description: string;
  startingPrice: number;
  includes: string[];
};

export type BusinessSettings = {
  businessName: string;
  shortName: string;
  tagline: string;
  phone: string;
  email: string;
  serviceAreas: string[];
  packages: ServicePackage[];
  googleReviewLink: string;
  primaryBrandColor: string;
};
