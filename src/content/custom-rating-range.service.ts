const EXTRA_LOWER_RATINGS = [-600];

class CustomRatingRangeService {
  init() {
    document.addEventListener(
      "animationstart",
      (event: AnimationEvent) => {
        if (event.animationName !== "ratingRangAppearEvent") {
          return;
        }

        this.handleRatingRange();
      },
      false
    );
  }

  private handleRatingRange() {
    const rangeSelect = document.querySelector<HTMLSelectElement>(
      'select[aria-label="Lower Rating Range"], .rating-range-select-component select'
    );

    if (!rangeSelect) {
      return;
    }

    EXTRA_LOWER_RATINGS.forEach((rating) =>
      this.insertRatingOption(rangeSelect, rating)
    );
  }

  private insertRatingOption(rangeSelect: HTMLSelectElement, rating: number) {
    const value = rating.toString();
    const options = Array.from(rangeSelect.options);

    if (options.some((option) => option.value === value)) {
      return;
    }

    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;

    const nextOption = options.find(
      (existing) => Number(existing.value) > rating
    );

    rangeSelect.insertBefore(option, nextOption ?? null);
  }
}

export const customRatingRangeService = new CustomRatingRangeService();
