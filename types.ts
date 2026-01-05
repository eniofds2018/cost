
// Added React import to fix "Cannot find namespace 'React'" error when using React.ReactNode
import React from 'react';

export interface QuickActionProps {
  icon: React.ReactNode;
  label: string;
  subtitle?: string;
  variant?: 'primary' | 'secondary';
}

export interface Expense {
  id: string;
  date: string;
  title: string;
  category: string;
  assignedTo: string;
  location: string;
  amount: string;
}