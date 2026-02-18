
import React from 'react';

export enum ProjectCategory {
  ALL = 'الكل',
  PROGRAMMING = 'برمجة',
  DESIGN = 'تصميم'
}

export interface Project {
  id: number;
  title: string;
  category: ProjectCategory;
  image: string;
  description?: string;
  delay: number;
  link?: string;
}

export interface Service {
  id: string;
  title: string;
  description: string;
  image: string;
  icon: React.ReactNode;
  features: string[];
}
