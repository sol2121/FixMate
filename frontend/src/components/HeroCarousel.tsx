import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Image,
  type ImageSourcePropType,
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  ScrollView,
  type ScrollViewInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useThemedStyles } from '../theme/ThemeContext';

export type HeroCarouselSlide = {
  id: string;
  emoji: string;
  support?: string;
  caption: string;
  image?: ImageSourcePropType;
};

type HeroCarouselProps = {
  slides: HeroCarouselSlide[];
  badge?: ImageSourcePropType;
};

const AUTO_ADVANCE_MS = 5000;
const MANUAL_PAUSE_MS = 7000;

export default function HeroCarousel({
  slides,
  badge,
}: HeroCarouselProps) {
  const styles = useThemedStyles(baseStyles);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const indexRef = useRef(0);
  const draggingRef = useRef(false);
  const resumeAtRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [width, setWidth] = useState(0);
  const [hoveredSlide, setHoveredSlide] = useState<string | null>(null);

  const goToSlide = useCallback(
    (nextIndex: number, animated = true) => {
      if (slides.length === 0) {
        return;
      }

      const wrapped = ((nextIndex % slides.length) + slides.length) % slides.length;
      indexRef.current = wrapped;
      setActiveIndex(wrapped);

      if (width > 0) {
        scrollRef.current?.scrollTo({
          x: wrapped * width,
          animated,
        });
      }
    },
    [slides.length, width],
  );

  useEffect(() => {
    if (slides.length < 2 || width <= 0) {
      return;
    }

    const timer = setInterval(() => {
      if (draggingRef.current || Date.now() < resumeAtRef.current) {
        return;
      }
      goToSlide(indexRef.current + 1);
    }, AUTO_ADVANCE_MS);

    return () => clearInterval(timer);
  }, [goToSlide, slides.length, width]);

  useEffect(() => {
    if (activeIndex > slides.length - 1) {
      goToSlide(0, false);
    }
  }, [activeIndex, goToSlide, slides.length]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextWidth = Math.round(event.nativeEvent.layout.width);
    if (nextWidth > 0 && nextWidth !== width) {
      setWidth(nextWidth);
      requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({
          x: indexRef.current * nextWidth,
          animated: false,
        });
      });
    }
  };

  const handleDragStart = () => {
    draggingRef.current = true;
    resumeAtRef.current = Date.now() + MANUAL_PAUSE_MS;
  };

  const syncIndexFromOffset = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    if (width <= 0) {
      return;
    }

    const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    const bounded = Math.max(0, Math.min(slides.length - 1, nextIndex));
    if (bounded !== indexRef.current) {
      indexRef.current = bounded;
      setActiveIndex(bounded);
    }
  };

  const handleDragEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    draggingRef.current = false;
    resumeAtRef.current = Date.now() + MANUAL_PAUSE_MS;
    syncIndexFromOffset(event);
  };

  const handleMomentumEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>,
  ) => {
    syncIndexFromOffset(event);
  };

  const handleScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    if (!draggingRef.current) {
      return;
    }
    syncIndexFromOffset(event);
  };

  const artworkHeight =
    width > 0 ? Math.round(Math.min(220, Math.max(150, width * 0.5))) : 180;

  return (
    <View style={styles.container}>
      <View onLayout={handleLayout} style={styles.viewport}>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          bounces={false}
          decelerationRate="fast"
          disableIntervalMomentum
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          snapToAlignment="start"
          snapToInterval={width > 0 ? width : undefined}
          onScrollBeginDrag={handleDragStart}
          onScroll={handleScroll}
          onScrollEndDrag={handleDragEnd}
          onMomentumScrollEnd={handleMomentumEnd}
          accessibilityLabel="Fix-Mate illustration carousel"
        >
          {slides.map((slide) => (
            <View
              key={slide.id}
              style={[styles.slide, width > 0 && { width }]}
            >
              <Pressable
                accessibilityRole="image"
                accessibilityLabel={slide.caption}
                onHoverIn={() => setHoveredSlide(slide.id)}
                onHoverOut={() =>
                  setHoveredSlide((current) =>
                    current === slide.id ? null : current,
                  )
                }
                style={({ pressed }) => [
                  styles.artwork,
                  { height: artworkHeight },
                  hoveredSlide === slide.id && styles.artworkHovered,
                  pressed && styles.artworkPressed,
                ]}
              >
                {badge ? (
                  <Image
                    source={badge}
                    resizeMode="cover"
                    style={styles.badge}
                  />
                ) : null}
                {slide.image ? (
                  <Image
                    source={slide.image}
                    resizeMode="contain"
                    style={styles.artworkImage}
                  />
                ) : (
                  <>
                    <Text style={styles.artworkEmoji}>{slide.emoji}</Text>
                    {slide.support ? (
                      <Text style={styles.artworkSupport}>{slide.support}</Text>
                    ) : null}
                  </>
                )}
              </Pressable>
              <Text style={styles.caption}>{slide.caption}</Text>
            </View>
          ))}
        </ScrollView>
      </View>
    </View>
  );
}

const colors = {
  illustration: '#E3E9FF',
  illustrationBorder: '#CFD8F4',
  navy: '#173B57',
  borderStrong: '#CBD5E1',
} as const;

const baseStyles = StyleSheet.create({
  container: {
    alignSelf: 'stretch',
    marginBottom: 18,
    width: '100%',
  },
  viewport: {
    borderRadius: 16,
    overflow: 'hidden',
    width: '100%',
  },
  slide: {
    alignItems: 'center',
    paddingHorizontal: 2,
  },
  artwork: {
    alignItems: 'center',
    backgroundColor: colors.illustration,
    borderColor: colors.illustrationBorder,
    borderRadius: 16,
    borderWidth: 1,
    justifyContent: 'center',
    overflow: 'hidden',
    width: '100%',
  },
  artworkHovered: {
    borderColor: colors.borderStrong,
    shadowColor: colors.navy,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 12,
    transform: [{ scale: 1.015 }],
  },
  artworkPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  artworkImage: {
    height: '78%',
    width: '78%',
  },
  artworkEmoji: {
    fontSize: 62,
    lineHeight: 74,
  },
  artworkSupport: {
    fontSize: 22,
    letterSpacing: 5,
    lineHeight: 28,
    marginTop: 4,
  },
  badge: {
    borderRadius: 8,
    height: 26,
    opacity: 0.9,
    position: 'absolute',
    right: 10,
    top: 10,
    width: 26,
  },
  caption: {
    color: colors.navy,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 20,
    marginTop: 12,
    textAlign: 'center',
  },
});
