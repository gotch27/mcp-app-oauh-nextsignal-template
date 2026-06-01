import { getFruitDetails } from "@/nextsignal/processes/business/get-fruit-details";
import { getUserProfile } from "@/nextsignal/processes/business/get-user-profile";
import { searchFruits } from "@/nextsignal/processes/business/search-fruits";

export const processes = [getUserProfile, searchFruits, getFruitDetails];
