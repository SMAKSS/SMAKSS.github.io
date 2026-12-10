import { Text } from '@components/Text';
import { AskMaxDetails } from './AskMaxDetails';
import { AskMaxReply } from './AskMaxReply';
import type { AskMaxExchangePropsType } from './ask-max.type';

/**
 * Displays a submitted question with its reply and citations when available.
 */
export const AskMaxExchange = ({ question, result }: AskMaxExchangePropsType) => (
  <div className="ask-max-turn">
    <div className="ask-max-exchange">
      <div className="ask-max-sent-question">
        <Text as="p" dir="auto" weight="medium">
          {question}
        </Text>
      </div>
      <AskMaxReply pending={result === null} result={result} />
    </div>
    {result?.status === 'answered' ? <AskMaxDetails citations={result.citations} /> : null}
  </div>
);
