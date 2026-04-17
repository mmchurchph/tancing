import { Officiant } from '@mmchurchph/types';

interface OfficiantSelectProps {
  officiants: Officiant[];
  selected: string;
  setOfficiant: (value: string) => void;
  callback?: () => void;
}

export const OfficiantSelect = ({
  officiants,
  selected,
  setOfficiant,
  callback,
}: OfficiantSelectProps) => {
  return (
    <select
      value={selected}
      onChange={e => {
        setOfficiant(e.target.value);
        callback?.();
      }}>
      {officiants.map((officiant) => (
        <option key={officiant.officiant_id} value={officiant.officiant_id}>
          {officiant.last_name}, {officiant.first_name}{officiant.middle_name ? ` ${officiant.middle_name}` : ''}
        </option>
      ))}
    </select>
  );
};
