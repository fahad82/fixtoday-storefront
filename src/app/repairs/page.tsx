import { Suspense } from 'react';
import type { Metadata } from 'next';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import RepairPicker from './RepairPicker';

export const metadata: Metadata = {
  title: 'Repair prices | FixToday',
  description: 'Phone, tablet, laptop and console repairs. Choose your model to see the price, repair time and warranty, then book online.',
};

export default function RepairsPage() {
  return (
    <>
      <Navbar />
      <Suspense fallback={<div className="min-h-[60vh]" />}>
        <RepairPicker />
      </Suspense>
      <Footer />
    </>
  );
}
