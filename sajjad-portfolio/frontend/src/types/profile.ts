
export interface Profile {
  id: number;

  nameFa: string;
  nameEn: string;

  titleFa: string;
  titleEn: string;

  bioFa: string;
  bioEn: string;

  email: string | null;
  phone: string | null;
  location: string | null;

  github: string | null;
  linkedin: string | null;
  instagram: string | null;

  aboutLabelFa: string;
  aboutLabelEn: string;

  aboutItem1Fa: string;
  aboutItem1En: string;

  aboutItem2Fa: string;
  aboutItem2En: string;

  aboutItem3Fa: string;
  aboutItem3En: string;

  aboutTaglineFa: string;
  aboutTaglineEn: string;

  aboutButtonFa: string;
  aboutButtonEn: string;

  moreAboutTitleFa: string;
  moreAboutTitleEn: string;
  moreAboutIntroFa: string;
  moreAboutIntroEn: string;
  moreAboutContentFa: string;
  moreAboutContentEn: string;

  updatedAt: string;
}

export interface ProfileResponse {
  success: boolean;
  data: Profile | null;
}
