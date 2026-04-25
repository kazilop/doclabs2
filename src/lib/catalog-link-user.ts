/** Пользователь для привязки к карточке специалиста (тот же tenant). */
export type LinkUserOption = {
  id: string;
  email: string | null;
  name: string | null;
  companyId: string;
};
