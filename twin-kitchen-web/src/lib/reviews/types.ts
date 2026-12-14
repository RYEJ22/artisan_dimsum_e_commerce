export interface ApprovedReviewItem {
  readonly id: string;
  readonly productId: string;
  readonly productSlug: string;
  readonly productName: string;
  readonly customerName: string;
  readonly rating: number;
  readonly comment: string;
  readonly tasteMetric1Label: string;
  readonly tasteMetric1Score: number;
  readonly tasteMetric2Label: string;
  readonly tasteMetric2Score: number;
  readonly isVerifiedBuyer: boolean;
  readonly createdAt: string;
}

export interface ReviewsSummaryData {
  readonly reviews: readonly ApprovedReviewItem[];
  readonly totalCount: number;
  readonly averageRating: number | null;
  readonly isBackendConnected: boolean;
}

export interface ReviewProductOption {
  readonly id: string;
  readonly slug: string;
  readonly name: string;
}

export interface SubmitReviewFieldErrors {
  readonly productId?: string;
  readonly customerName?: string;
  readonly orderCode?: string;
  readonly rating?: string;
  readonly comment?: string;
  readonly tasteMetric1Score?: string;
  readonly tasteMetric2Score?: string;
}

export interface SubmitReviewActionState {
  readonly status: "idle" | "success" | "error";
  readonly message: string;
  readonly fieldErrors?: SubmitReviewFieldErrors;
}

export const INITIAL_SUBMIT_REVIEW_STATE: SubmitReviewActionState = {
  status: "idle",
  message: "",
};
