import { fetchPastEvents } from './past-events.api';

const getAge = (): number => {
  const today = new Date();
  const birthDate = new Date('2011-10-25');
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

type Numbers = {
  value: number;
  text: string;
};
export const fetchNumbers = async (): Promise<Numbers[]> => {
  const pastEvents = await fetchPastEvents();
  const numberOfEvents = pastEvents.length + 27;
  const goingToEventCount = pastEvents.reduce((acc, event) => acc + event.rsvps.yesCount, 0);

  return [
    {
      value: numberOfEvents,
      text: 'Événements organisés',
    },
    {
      value: 4050,
      text: 'Inscrits sur Meetup',
    },
    {
      value: getAge(),
      text: "Années d'activité",
    },
    {
      value: goingToEventCount,
      text: 'Participants au total',
    },
  ];
};
