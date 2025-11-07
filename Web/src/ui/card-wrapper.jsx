import React, {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useEffect,
  useMemo,
  useRef,
} from "react";
import gsap from "gsap";

export const Card = forwardRef(({ customClass, ...rest }, ref) => (
  <div
    ref={ref}
    {...rest}
    className={`absolute top-1/2 left-1/2 rounded-xl border border-white bg-black [transform-style:preserve-3d] [will-change:transform] [backface-visibility:hidden] ${
      customClass ?? ""
    } ${rest.className ?? ""}`.trim()}
  />
));
Card.displayName = "Card";

const makeSlot = (i, distX, distY, total) => ({
  x: i * distX,
  y: -i * distY,
  z: -i * distX * 1.5,
  zIndex: total - i,
});

const placeNow = (el, slot, skew) =>
  gsap.set(el, {
    x: slot.x,
    y: slot.y,
    z: slot.z,
    xPercent: -50,
    yPercent: -50,
    skewY: skew,
    transformOrigin: "center center",
    zIndex: slot.zIndex,
    force3D: true,
  });

const CardSwap = ({
  width = 500,
  height = 400,
  cardDistance = 60,
  verticalDistance = 70,
  delay = 5000,
  pauseOnHover = false,
  onCardClick,
  onActiveCardChange,
  skewAmount = 6,
  easing = "elastic",
  children,
}) => {
  const config =
    easing === "elastic"
      ? {
          ease: "elastic.out(0.6,0.9)",
          durDrop: 2,
          durMove: 2,
          durReturn: 2,
          promoteOverlap: 0.9,
          returnDelay: 0.05,
        }
      : {
          ease: "power1.inOut",
          durDrop: 0.8,
          durMove: 0.8,
          durReturn: 0.8,
          promoteOverlap: 0.45,
          returnDelay: 0.2,
        };

  const childArr = useMemo(() => Children.toArray(children), [children]);
  const refs = useMemo(
    () => childArr.map(() => React.createRef()),
    [childArr.length]
  );

  const order = useRef(Array.from({ length: childArr.length }, (_, i) => i));
  const configRef = useRef(config);

  // Cache config to avoid recreation
  useMemo(() => {
    configRef.current = config;
  }, [config.ease, config.durDrop, config.durMove, config.durReturn]);

  const tlRef = useRef(null);
  const intervalRef = useRef();
  const container = useRef(null);

  useEffect(() => {
    const total = refs.length;
    if (total === 0) return;

    // Batch initial positioning for better performance
    gsap.set(
      refs.map((r) => r.current),
      { force3D: true }
    );
    refs.forEach((r, i) => {
      if (r.current) {
        placeNow(
          r.current,
          makeSlot(i, cardDistance, verticalDistance, total),
          skewAmount
        );
      }
    });

    // Notify initial active card
    onActiveCardChange?.(order.current[0]);

    const swap = () => {
      if (order.current.length < 2) return;

      const [front, ...rest] = order.current;
      const elFront = refs[front]?.current;
      if (!elFront) return;

      const currentConfig = configRef.current;
      const tl = gsap.timeline({
        onComplete: () => {
          order.current = [...rest, front];
          onActiveCardChange?.(rest[0]);
        },
      });
      tlRef.current = tl;

      // Optimize animation with single timeline
      tl.to(elFront, {
        y: "+=500",
        duration: currentConfig.durDrop,
        ease: currentConfig.ease,
      })
        .addLabel(
          "promote",
          `-=${currentConfig.durDrop * currentConfig.promoteOverlap}`
        )
        .call(
          () => {
            // Batch z-index updates
            rest.forEach((idx, i) => {
              const slot = makeSlot(
                i,
                cardDistance,
                verticalDistance,
                refs.length
              );
              gsap.set(refs[idx].current, { zIndex: slot.zIndex });
            });
          },
          undefined,
          "promote"
        );

      // Batch promote animations
      rest.forEach((idx, i) => {
        const el = refs[idx]?.current;
        if (el) {
          const slot = makeSlot(i, cardDistance, verticalDistance, refs.length);
          tl.to(
            el,
            {
              x: slot.x,
              y: slot.y,
              z: slot.z,
              duration: currentConfig.durMove,
              ease: currentConfig.ease,
            },
            `promote+=${i * 0.1}` // Reduce stagger for smoother animation
          );
        }
      });

      const backSlot = makeSlot(
        refs.length - 1,
        cardDistance,
        verticalDistance,
        refs.length
      );
      tl.addLabel(
        "return",
        `promote+=${currentConfig.durMove * currentConfig.returnDelay}`
      )
        .call(
          () => {
            gsap.set(elFront, { zIndex: backSlot.zIndex });
          },
          undefined,
          "return"
        )
        .to(
          elFront,
          {
            x: backSlot.x,
            y: backSlot.y,
            z: backSlot.z,
            duration: currentConfig.durReturn,
            ease: currentConfig.ease,
          },
          "return"
        );
    };

    swap();
    intervalRef.current = window.setInterval(swap, delay);

    if (pauseOnHover && container.current) {
      const node = container.current;
      const pause = () => {
        tlRef.current?.pause();
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      };
      const resume = () => {
        tlRef.current?.play();
        if (!intervalRef.current) {
          intervalRef.current = window.setInterval(swap, delay);
        }
      };

      // Use passive listeners for better performance
      node.addEventListener("mouseenter", pause, { passive: true });
      node.addEventListener("mouseleave", resume, { passive: true });

      return () => {
        node.removeEventListener("mouseenter", pause);
        node.removeEventListener("mouseleave", resume);
        if (intervalRef.current) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      };
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [cardDistance, verticalDistance, delay, pauseOnHover, skewAmount, easing]);

  const rendered = useMemo(
    () =>
      childArr.map((child, i) =>
        isValidElement(child)
          ? cloneElement(child, {
              key: child.key || i,
              ref: refs[i],
              style: { width, height, ...(child.props.style ?? {}) },
              onClick: (e) => {
                child.props.onClick?.(e);
                onCardClick?.(i);
              },
            })
          : child
      ),
    [childArr, refs, width, height, onCardClick]
  );

  return (
    <div
      ref={container}
      className="absolute bottom-0 right-0 transform translate-x-[5%] translate-y-[20%] origin-bottom-right perspective-[900px] overflow-visible max-[768px]:translate-x-[25%] max-[768px]:translate-y-[25%] max-[768px]:scale-[0.75] max-[480px]:translate-x-[25%] max-[480px]:translate-y-[25%] max-[480px]:scale-[0.55]"
      style={{ width, height }}
    >
      {rendered}
    </div>
  );
};

export default CardSwap;
