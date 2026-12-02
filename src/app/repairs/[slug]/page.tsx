import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Navbar from '../../../components/common/Navbar';
import Footer from '../../../components/common/Footer';
import { repairService, CatalogDeviceDetail } from '../../../services/repairService';
import ModelRepairs from './ModelRepairs';

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function load(slug: string): Promise<CatalogDeviceDetail | null> {
  try {
    return await repairService.device(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const device = await load((await params).slug);
  if (!device) return { title: 'Repair not found | FixToday' };
  const name = `${device.brand} ${device.model}`;
  return {
    title: `${name} repair prices | FixToday`,
    description: `${name} screen, battery, camera and charging port repairs. See prices, repair times and warranty, and book online.`,
  };
}

export default async function ModelRepairPage({ params }: PageProps) {
  const device = await load((await params).slug);
  if (!device) notFound();
  return (
    <>
      <Navbar />
      <ModelRepairs device={device} />
      <Footer />
    </>
  );
}
