import { Disease } from '../types';

export const DISEASES: Disease[] = [
  {
    id: 'common-cold',
    name: 'Common Cold',
    description: 'A viral infection of your nose and throat (upper respiratory tract). It\'s usually harmless, although it might not feel that way.',
    symptoms: ['Runny or stuffy nose', 'Sore throat', 'Cough', 'Congestion', 'Slight body aches', 'Mild headache', 'Sneezing', 'Low-grade fever'],
    precautions: ['Stay hydrated', 'Rest well', 'Wash hands frequently', 'Avoid close contact with others'],
    treatment: 'Over-the-counter cold medications, rest, and fluids.',
    whenToSeeDoctor: 'If symptoms last more than 10 days or are severe.',
    confidenceRange: [85, 95]
  },
  {
    id: 'flu',
    name: 'Influenza (Flu)',
    description: 'A common viral infection that can be deadly, especially in high-risk groups.',
    symptoms: ['Fever', 'Chills', 'Muscle aches', 'Cough', 'Congestion', 'Runny nose', 'Headaches', 'Fatigue'],
    precautions: ['Get annual flu vaccine', 'Wash hands often', 'Avoid crowds during peak season', 'Cover your mouth when coughing'],
    treatment: 'Rest, fluids, and antiviral drugs if prescribed by a doctor.',
    whenToSeeDoctor: 'If you have difficulty breathing, chest pain, or sudden dizziness.',
    confidenceRange: [80, 90]
  },
  {
    id: 'dengue',
    name: 'Dengue Fever',
    description: 'A mosquito-borne viral disease occurring in tropical and subtropical areas.',
    symptoms: ['High fever', 'Severe headache', 'Pain behind the eyes', 'Muscle and joint pain', 'Nausea', 'Vomiting', 'Swollen glands', 'Rash'],
    precautions: ['Use mosquito repellent', 'Wear long-sleeved clothes', 'Remove standing water around home', 'Use mosquito nets'],
    treatment: 'Pain relievers (avoid aspirin), fluids, and rest. Hospitalization may be needed for severe cases.',
    whenToSeeDoctor: 'Immediately if you develop severe abdominal pain, persistent vomiting, or bleeding from gums.',
    confidenceRange: [75, 85]
  },
  {
    id: 'malaria',
    name: 'Malaria',
    description: 'A disease caused by a parasite, transmitted through the bite of infected mosquitoes.',
    symptoms: ['Fever', 'Chills', 'Headache', 'Nausea and vomiting', 'Muscle pain and fatigue', 'Sweating', 'Chest or abdominal pain', 'Cough'],
    precautions: ['Sleep under insecticide-treated nets', 'Use insect repellent', 'Take preventive antimalarial medication if traveling', 'Wear protective clothing'],
    treatment: 'Prescription antimalarial drugs.',
    whenToSeeDoctor: 'Immediately if you experience high fever while living in or after traveling to a high-risk area.',
    confidenceRange: [70, 80]
  },
  {
    id: 'covid-19',
    name: 'COVID-19',
    description: 'An infectious disease caused by the SARS-CoV-2 virus.',
    symptoms: ['Fever or chills', 'Cough', 'Shortness of breath', 'Fatigue', 'Muscle or body aches', 'Headache', 'New loss of taste or smell', 'Sore throat'],
    precautions: ['Get vaccinated', 'Wear a mask in crowded places', 'Maintain social distance', 'Wash hands frequently'],
    treatment: 'Supportive care, isolation, and specific antiviral treatments as prescribed.',
    whenToSeeDoctor: 'If you have trouble breathing, persistent chest pain, or new confusion.',
    confidenceRange: [85, 95]
  },
  {
    id: 'typhoid',
    name: 'Typhoid Fever',
    description: 'A bacterial infection that can spread throughout the body, affecting many organs.',
    symptoms: ['Prolonged high fever', 'Fatigue', 'Headache', 'Nausea', 'Abdominal pain', 'Constipation or diarrhea', 'Rash (rose spots)'],
    precautions: ['Drink only bottled or boiled water', 'Avoid raw fruits and vegetables', 'Eat hot, freshly cooked food', 'Practice good hand hygiene'],
    treatment: 'Antibiotics prescribed by a doctor.',
    whenToSeeDoctor: 'If you have a persistent high fever and feel very ill.',
    confidenceRange: [75, 85]
  }
];

export const ALL_SYMPTOMS = Array.from(new Set([
  ...DISEASES.flatMap(d => d.symptoms),
  'Back pain', 'Chest pain', 'Dizziness', 'Loss of appetite', 'Skin rash', 'Joint stiffness', 'Dehydration', 'Confusion', 'Shortness of breath'
])).sort();
