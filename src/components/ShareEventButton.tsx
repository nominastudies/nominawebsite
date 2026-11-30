import { ShareButton } from "./ShareButton";

type Props = {
  title: string;
  label: string;
  copiedLabel: string;
  errorLabel: string;
};

export function ShareEventButton(props: Props) {
  return (
    <ShareButton
      {...props}
      buttonClassName="editorial-event__share-button"
      statusClassName="editorial-event__share-status"
    />
  );
}
