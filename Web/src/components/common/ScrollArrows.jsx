import ChevronLeftIcon from "../icons/ChevronLeftIcon";
import ChevronRightIcon from "../icons/ChevronRightIcon";

const ScrollArrows = ({
  canScrollLeft,
  canScrollRight,
  onScrollLeft,
  onScrollRight,
  variant = "default",
}) => {
  const variants = {
    default: {
      buttonClass:
        "absolute z-20 p-3 transition-all duration-200 transform -translate-y-1/2 rounded-full shadow-xl bg-black/80 backdrop-blur-md top-1/2 hover:bg-black hover:scale-110 focus:outline-none focus:ring-2 focus:ring-blue-500",
      iconClass: "w-6 h-6 text-white",
    },
    minimal: {
      buttonClass:
        "absolute z-10 p-3 transition-all transform -translate-y-1/2 bg-black rounded-full opacity-0 top-1/2 bg-opacity-70 backdrop-blur-sm group-hover:opacity-100 hover:bg-opacity-90 hover:scale-110",
      iconClass: "w-6 h-6 text-white",
    },
    floating: {
      buttonClass:
        "absolute z-20 p-2 transition-all duration-300 transform -translate-y-1/2 bg-white rounded-full shadow-lg top-1/2 hover:scale-110 focus:outline-none",
      iconClass: "w-5 h-5 text-gray-800",
    },
  };

  const style = variants[variant] || variants.default;

  return (
    <>
      {canScrollLeft && (
        <button
          onClick={onScrollLeft}
          className={`left-0 ${style.buttonClass}`}
          aria-label="Cuộn sang trái"
        >
          <ChevronLeftIcon className={style.iconClass} />
        </button>
      )}

      {canScrollRight && (
        <button
          onClick={onScrollRight}
          className={`right-0 ${style.buttonClass}`}
          aria-label="Cuộn sang phải"
        >
          <ChevronRightIcon className={style.iconClass} />
        </button>
      )}
    </>
  );
};

export default ScrollArrows;
