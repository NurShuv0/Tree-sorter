import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router';
import { Search, ArrowRight, Bot, ScanSearch, Sparkles, Stethoscope } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { PlantCard } from '../components/PlantCard';
import { WeatherCard } from '../components/WeatherCard';
import { CategoryCard } from '../components/CategoryCard';
import { DailyTip } from '../components/DailyTip';
import { BotanicalHero3D } from '../components/home/BotanicalHero3D';
import { usePlants } from '../../lib/usePlants';
import { getSeasonalWeatherEstimate } from '../../lib/recommendations';
import { useWeather } from '../../lib/useWeather';
import { getFavorites, toggleFavorite } from '../../lib/favorites';
import { toast } from 'sonner';
import { motion, useReducedMotion } from 'motion/react';

export function HomePage() {
  const [favorites, setFavorites] = useState<number[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const { plants } = usePlants();
  const shouldReduceMotion = useReducedMotion();

  // Live weather only if location access was already granted (no prompt on the
  // landing page); otherwise show typical values for the current season.
  const { weather: liveWeather } = useWeather({ requestPermission: false });
  const seasonalEstimate = useMemo(() => getSeasonalWeatherEstimate(), []);
  const weather = liveWeather ?? seasonalEstimate;

  useEffect(() => {
    setFavorites(getFavorites());
  }, []);

  const handleToggleFavorite = (plantId: number) => {
    const isFav = toggleFavorite(plantId);
    setFavorites(getFavorites());
    toast.success(isFav ? 'Added to favorites!' : 'Removed from favorites');
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/plants?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const featuredPlants = plants.filter(p => p.isFeatured).slice(0, 6);
  const beginnerPlants = plants.filter(p => p.isBeginner).slice(0, 4);

  const categoryCounts = {
    Fruits: plants.filter(p => p.category === 'Fruits').length,
    Vegetables: plants.filter(p => p.category === 'Vegetables').length,
    Flowers: plants.filter(p => p.category === 'Flowers').length,
    Herbs: plants.filter(p => p.category === 'Herbs').length,
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border/60 bg-gradient-to-b from-[#FFFFFF] via-[#F5FAF5] to-[#ECF6EE] dark:from-[#0D1B14] dark:via-[#102219] dark:to-[#0D1B14]">
        {/* Ambient architectural glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 size-[540px] rounded-full bg-[radial-gradient(circle,rgba(99,183,122,0.18)_0%,rgba(33,140,82,0.06)_48%,transparent_72%)] blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-24 size-[420px] rounded-full bg-[radial-gradient(circle,rgba(33,140,82,0.10)_0%,transparent_70%)] blur-2xl"
        />
        {/* Subtle grid texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.18]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(18, 61, 42, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(18, 61, 42, 0.04) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'radial-gradient(ellipse 80% 75% at 50% 45%, black 35%, transparent 100%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 80% 75% at 50% 45%, black 35%, transparent 100%)',
          }}
        />

        <div className="container relative z-10 mx-auto px-4 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left column — Messaging & CTAs */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left"
            >
              {/* AI Badge */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.05 }}
                className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-white/80 dark:bg-card/75 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[#123D2A] dark:text-[#8DE0A3] shadow-[0_4px_14px_rgba(18,61,42,0.06)] backdrop-blur-sm"
              >
                <Sparkles className="size-3.5 text-primary" />
                <span>AI-Powered Plant Intelligence</span>
              </motion.div>

              {/* Main Heading */}
              <motion.h1
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.12 }}
                className="text-4xl font-extrabold leading-[1.08] tracking-[-0.03em] text-[#172B21] dark:text-[#F0F7F2] sm:text-5xl xl:text-[3.65rem]"
              >
                Grow Smarter.
                <br />
                <span className="bg-gradient-to-r from-[#123D2A] via-[#218C52] to-[#4DAE6E] dark:from-[#9AE6AF] dark:via-[#63B77A] dark:to-[#B5F0C5] bg-clip-text text-transparent">
                  Let Nature Thrive.
                </span>
              </motion.h1>

              {/* Supporting Description */}
              <motion.p
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
              >
                Your intelligent plant companion for discovering plants, diagnosing diseases,
                and providing personalized care with the power of AI.
              </motion.p>

              {/* CTAs */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.28 }}
                className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:items-center"
              >
                <Button
                  asChild
                  size="lg"
                  className="h-12 rounded-xl bg-gradient-to-r from-[#123D2A] to-[#218C52] hover:from-[#0E3122] hover:to-[#1C7946] dark:from-[#63B77A] dark:to-[#4DA265] dark:text-[#0D1B14] px-7 text-sm font-semibold text-white shadow-[0_10px_26px_rgba(33,140,82,0.28)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_14px_30px_rgba(33,140,82,0.34)]"
                >
                  <Link to="/plants">
                    Explore Plants
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>

                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="h-12 rounded-xl border-primary/25 bg-white/80 dark:bg-card/70 px-6 text-sm font-semibold text-[#123D2A] dark:text-[#EDF6F0] shadow-xs backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:bg-white dark:hover:bg-card"
                >
                  <Link to="/disease-scan">
                    <Stethoscope className="mr-2 size-4 text-primary" />
                    Try AI Plant Doctor
                  </Link>
                </Button>
              </motion.div>

              {/* Trust Indicator */}
              <motion.div
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.4 }}
                className="mt-8 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-border/70 pt-5 text-xs font-medium text-muted-foreground sm:text-[13px] lg:justify-start"
              >
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
                  Smart Plant Care
                </span>
                <span className="text-border" aria-hidden="true">|</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-[#63B77A]" aria-hidden="true" />
                  AI Disease Detection
                </span>
                <span className="text-border" aria-hidden="true">|</span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="size-1.5 rounded-full bg-[#123D2A] dark:bg-[#9AE6AF]" aria-hidden="true" />
                  Live Weather Insights
                </span>
              </motion.div>
            </motion.div>

            {/* Right column — Interactive 3D Botanical Scene */}
            <div className="relative flex items-center justify-center lg:col-span-6">
              <BotanicalHero3D />
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-10 sm:py-12">
        {/* Quick Plant Search Bar */}
        <section className="mb-10">
          <form
            onSubmit={handleSearch}
            className="mx-auto max-w-3xl rounded-2xl border border-border bg-card/90 p-2 shadow-[0_10px_30px_rgba(18,61,42,0.06)] backdrop-blur-sm"
          >
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search plants by name, care level, or category…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-11 rounded-xl border-0 bg-transparent pl-10 text-sm shadow-none focus-visible:ring-1"
                />
              </div>
              <Button type="submit" size="lg" className="h-11 rounded-xl px-7 text-sm font-semibold">
                Search Plants
              </Button>
            </div>
          </form>
        </section>
        {/* Weather Widget */}
        <section className="mb-16">
          <div className="grid md:grid-cols-2 gap-6">
            <WeatherCard weather={weather} isEstimate={!liveWeather} />
            <DailyTip />
          </div>
        </section>

        {/* Smart Tools */}
        <section className="mb-16">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mb-8 max-w-2xl"
          >
            <h2 className="text-3xl font-bold text-foreground">Smart Tools for Healthier Trees</h2>
            <p className="mt-3 text-muted-foreground">
              Use AI-assisted guidance to understand your trees, identify symptoms, and take better care of your garden.
            </p>
          </motion.div>
          <div className="grid gap-6 md:grid-cols-2">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3 }}
              whileHover={{ y: -4 }}
              className="group rounded-2xl border bg-card p-6 shadow-sm transition-colors hover:border-primary/45"
            >
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                <Bot className="size-6" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-foreground">Ask the AI Tree Guide</h3>
              <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                Get clear answers about tree care, soil, watering, pruning, seasonal care, and common symptoms.
              </p>
              <Link to="/tree-assistant" className="mt-5 inline-flex">
                <Button>
                  Start a Conversation
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: 0.08 }}
              whileHover={{ y: -4 }}
              className="group rounded-2xl border bg-card p-6 shadow-sm transition-colors hover:border-primary/45"
            >
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
                <ScanSearch className="size-6" />
              </div>
              <h3 className="mt-5 text-xl font-semibold text-foreground">Scan Tree Diseases</h3>
              <p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">
                Upload a photo of affected leaves, bark, branches, or fruit for a preliminary visual health screening.
              </p>
              <Link to="/disease-scan" className="mt-5 inline-flex">
                <Button variant="outline">
                  Scan a Photo
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Category Shortcuts */}
        <section className="mb-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-3 text-foreground">Browse by Category</h2>
            <p className="text-muted-foreground">Explore plants by type and find what suits your garden best</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <CategoryCard title="Fruits" emoji="🍎" count={categoryCounts.Fruits} category="Fruits" />
            <CategoryCard title="Vegetables" emoji="🥕" count={categoryCounts.Vegetables} category="Vegetables" />
            <CategoryCard title="Flowers" emoji="🌸" count={categoryCounts.Flowers} category="Flowers" />
            <CategoryCard title="Herbs" emoji="🌿" count={categoryCounts.Herbs} category="Herbs" />
          </div>
        </section>

        {/* Featured Plants */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2 text-foreground">Featured Plants</h2>
              <p className="text-muted-foreground">Popular plants loved by gardeners</p>
            </div>
            <Link to="/plants">
              <Button variant="ghost">
                View All
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredPlants.map((plant) => (
              <PlantCard
                key={plant.id}
                plant={plant}
                isFavorite={favorites.includes(plant.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </section>

        {/* Beginner Friendly Section */}
        <section className="mb-16">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold mb-2 text-foreground">Beginner Friendly</h2>
              <p className="text-muted-foreground">Perfect plants to start your gardening journey</p>
            </div>
            <Link to="/plants?difficulty=Easy">
              <Button variant="ghost">
                View All
                <ArrowRight className="ml-2 size-4" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {beginnerPlants.map((plant) => (
              <PlantCard
                key={plant.id}
                plant={plant}
                isFavorite={favorites.includes(plant.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
