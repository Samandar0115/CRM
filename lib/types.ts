export type CustomerStatus =
  | "yangi"
  | "qongiroq_kutilmoqda"
  | "boglandim"
  | "qayta_qongiroq"
  | "buyurtma_boshladi"
  | "doimiy_mijoz"
  | "rad_etdi"
  | "muddati_otib_ketdi";

export type DeliveryMethod = "ombor" | "rs" | "filial" | "kuryer";

export type InteractionType =
  | "qongiroq"
  | "sms"
  | "telegram"
  | "uchrashuv"
  | "izoh"
  | "buyurtma";

export type AppToTeach =
  | "telegram_bot"
  | "payme_ilovasi"
  | "ipost_web"
  | "ipost_mobile"
  | "tracking_kanal";

export type EmployeeRole = "manager" | "operator";

export interface Employee {
  id: string;
  name: string;
  role: EmployeeRole;
  username: string;
  passwordHash: string;
  mustChangePassword?: boolean;
  phone?: string;
  active: boolean;
  createdAt: string;
}

export interface Interaction {
  id: string;
  date: string;
  type: InteractionType;
  operatorId?: string;
  scriptStage?: number;
  outcome: string;
  notes?: string;
}

export interface Customer {
  id: string;
  fullName: string;
  phone: string;
  extraPhone?: string;
  region?: string;
  address?: string;
  assignedOperatorId?: string;
  status: CustomerStatus;
  callbackDate?: string;
  orderStartDate?: string;
  appsToTeach: AppToTeach[];
  preferredBranch?: string;
  deliveryMethod?: DeliveryMethod;
  tariff?: string;
  previousCompetitor?: string;
  problemType?: string;
  monthlyOrderEstimate?: string;
  bonusOffered?: string;
  notes: string;
  interactions: Interaction[];
  createdAt: string;
  updatedAt: string;
}

export interface SessionInfo {
  userId: string;
  loginAt: string;
}

export interface AppData {
  customers: Customer[];
  employees: Employee[];
  session?: SessionInfo;
  version: number;
}
