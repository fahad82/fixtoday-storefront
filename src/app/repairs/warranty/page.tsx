import type { Metadata } from 'next';
import Navbar from '../../../components/common/Navbar';
import Footer from '../../../components/common/Footer';
import WarrantyClaim from './WarrantyClaim';

export const metadata: Metadata = {
  title: 'Repair warranty and claims | FixToday',
  description: 'What our repair warranty covers, and how to make a warranty claim online.',
};

export default function WarrantyPage() {
  return (
    <>
      <Navbar />
      <WarrantyClaim />
      <Footer />
    </>
  );
}
