import { useState, useEffect } from "react";
import HeroCardStack from "../../components/cards/home/HeroCardStack";

import CurvedGridSection from "../../sections/CurvedGridSection";
import Top10TrendingSection from "../../sections/TrendingSection";
import {
  mockFeaturedEvents,
  mockSpecialEvents,
  mockTrendingEvents,
  mockForYouEvents,
  mockWeekendEvents,
} from "../../mock/homeData";
import InfinityCircularSection from "../../sections/InfinityCircularSection";
import { eventService } from "../../services/eventService";

function Home() {
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [specialEvents, setSpecialEvents] = useState([]);
  const [trendingEvents, setTrendingEvents] = useState([]);
  const [forYouEvents, setForYouEvents] = useState([]);
  const [weekendEvents, setWeekendEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchHomeData = async () => {
      try {
        setLoading(true);
        const [featured, trending, specials, weekend, latest] = await Promise.all([
          eventService.getFeaturedEvents(),
          eventService.getTrendingEvents(),
          eventService.getSpecialEvents(),
          eventService.getWeekendEvents(),
          eventService.getLatestEvents(5),
        ]);

        if (!isMounted) return;

        const featuredList =
          Array.isArray(featured) && featured.length ? featured : mockFeaturedEvents;
        const trendingList =
          Array.isArray(trending) && trending.length ? trending : mockTrendingEvents;
        const specialList =
          Array.isArray(specials) && specials.length
            ? specials
            : featuredList.length
            ? featuredList
            : mockSpecialEvents;
        const weekendList =
          Array.isArray(weekend) && weekend.length ? weekend : mockWeekendEvents;
        const latestList =
          Array.isArray(latest) && latest.length ? latest : mockForYouEvents;

        setFeaturedEvents(featuredList);
        setTrendingEvents(trendingList);
        setSpecialEvents(specialList);
        setForYouEvents(latestList);
        setWeekendEvents(weekendList);
      } catch (error) {
        console.error("Error loading home data:", error);
        if (!isMounted) return;
        setFeaturedEvents(mockFeaturedEvents);
        setTrendingEvents(mockTrendingEvents);
        setSpecialEvents(mockSpecialEvents);
        setForYouEvents(mockForYouEvents);
        setWeekendEvents(mockWeekendEvents);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchHomeData();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleEventClick = (event) => {
    window.location.href = `/event/${event.id}`;
  };

  const handleRerouteClick = () => {
    window.location.href = "/search";
  };

  return (
    <>
      {/* Content */}
      <div className="relative z-10 min-h-screen">
        <HeroCardStack
          events={featuredEvents}
          loading={loading}
          onEventClick={handleEventClick}
        />

        <div className="w-full">
          <section className="px-4 py-3 md:py-4">
            <div className="mx-auto max-w-screen-2xl">
              <CurvedGridSection
                title="Sự kiện đặc biệt"
                events={specialEvents}
                onEventClick={handleEventClick}
                loading={loading}
              />
            </div>
          </section>
          <section className="px-4 py-3 md:py-4 lg:py-5 md:px-6">
            <div className="mx-auto max-w-screen-2xl">
              <Top10TrendingSection
                title="TOP 10 Xu Hướng"
                events={trendingEvents}
                onEventClick={handleEventClick}
                loading={loading}
              />
            </div>
          </section>{" "}
          {/* For You Section */}
          <section className="px-4 py-3 md:px-6">
            <div className="mx-auto max-w-screen-2xl">
              <InfinityCircularSection
                title="Dành cho bạn"
                events={forYouEvents}
                onEventClick={handleEventClick}
                loading={loading}
              />
            </div>
          </section>
          {/* This Weekend Section - Curved Grid */}
          <section className="px-4 py-3 md:py-4 lg:py-5 md:px-6">
            <div className="mx-auto max-w-screen-2xl">
              <CurvedGridSection
                title="Cuối tuần này"
                events={weekendEvents}
                onEventClick={handleEventClick}
                loading={loading}
              />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

export default Home;
