import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import GigCard from '../components/gigs/GigCard';

const CATEGORIES = [
  { name: 'Web Development', icon: '💻' },
  { name: 'Design & Creative', icon: '🎨' },
  { name: 'Digital Marketing', icon: '📱' },
  { name: 'Writing & Translation', icon: '✍️' },
  { name: 'Video & Animation', icon: '🎬' },
  { name: 'Mobile Development', icon: '📲' },
  { name: 'Music & Audio', icon: '🎵' },
  { name: 'Data & Analytics', icon: '📊' },
];

const Home = () => {
  const [featuredGigs, setFeaturedGigs] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const { data } = await api.get('/gigs?sort=popular&limit=8');
        setFeaturedGigs(data.gigs);
      } catch {}
    };
    fetchFeatured();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/gigs?search=${encodeURIComponent(searchQuery)}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-gray-900 to-gray-800 text-white py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl font-bold mb-4">
            Find the perfect <span className="text-green-400">freelance</span> service
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            Millions of talented freelancers. Trusted by thousands of businesses.
          </p>
          <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl mx-auto">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for any service..."
              className="flex-1 px-5 py-3 rounded-lg text-gray-900 text-base focus:outline-none focus:ring-2 focus:ring-green-400"
            />
            <button type="submit" className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors">
              Search
            </button>
          </form>
          <div className="flex flex-wrap gap-2 justify-center mt-5">
            {['Logo Design', 'WordPress', 'React', 'SEO', 'Video Editing'].map(tag => (
              <button
                key={tag}
                onClick={() => navigate(`/gigs?search=${tag}`)}
                className="text-sm bg-white/10 hover:bg-white/20 px-4 py-1.5 rounded-full transition-colors"
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-gray-900 mb-8">Explore Categories</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/gigs?category=${encodeURIComponent(cat.name)}`}
              className="card p-6 flex flex-col items-center gap-3 hover:border-green-300 hover:shadow-md transition-all cursor-pointer group"
            >
              <span className="text-4xl group-hover:scale-110 transition-transform">{cat.icon}</span>
              <span className="text-sm font-medium text-gray-700 text-center">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Gigs */}
      {featuredGigs.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 pb-16">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold text-gray-900">Popular Services</h2>
            <Link to="/gigs" className="text-green-600 hover:text-green-700 font-medium text-sm">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredGigs.map((gig) => <GigCard key={gig._id} gig={gig} />)}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-green-50 py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Ready to get started?</h2>
          <p className="text-gray-600 mb-8">Join thousands of freelancers and clients already using FreelanceHub.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="btn-primary">Join as a Client</Link>
            <Link to="/register" className="btn-secondary">Become a Freelancer</Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
