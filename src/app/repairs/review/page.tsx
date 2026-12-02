import type { Metadata } from 'next';
import Navbar from '../../../components/common/Navbar';
import Footer from '../../../components/common/Footer';
import { ReviewsSection, WriteReview } from '../../../components/reviews/Reviews';

export const metadata: Metadata = {
  title: 'Review your repair | FixToday',
  description: 'Tell other customers how your repair went. Only customers who collected a repair can review.',
};

export default function ReviewRepairPage() {
  return (
    <>
      <Navbar />
      <main className="bg-white">
        <section className="bg-gradient-to-br from-amber-400 via-orange-500 to-pink-500 text-white">
          <div className="max-w-4xl mx-auto px-5 sm:px-8 py-14">
            <p className="inline-flex px-3 py-1 rounded-full bg-white/20 text-xs font-semibold uppercase tracking-wider">Your feedback</p>
            <h1 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight">How did your repair go?</h1>
            <p className="mt-4 text-lg text-white/90 max-w-2xl">
              Your review helps other people choose the right repair. Use the repair ID and tracking code from your repair slip or email.
            </p>
          </div>
        </section>
        <section className="max-w-4xl mx-auto px-5 sm:px-8 py-10">
          <WriteReview kind="repair" />
        </section>
        <section className="bg-canvas border-t border-gray-100">
          <ReviewsSection
            className="max-w-6xl mx-auto px-5 sm:px-8 py-12"
            heading="Recent repair reviews"
            query={{ kind: 'repair', limit: 4 }}
            showSubject
            hideWhenEmpty
          />
        </section>
      </main>
      <Footer />
    </>
  );
}
