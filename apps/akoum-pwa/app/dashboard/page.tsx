'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import {
  IconBell,
  IconMenu2,
  IconCalendar,
  IconAlertCircle,
  IconBolt,
  IconMicrophone,
  IconCircleCheck,
  IconCloud,
  IconCloudRain,
  IconCloudSnow,
  IconSun as IconSunWeather,
  IconUser,
  IconSettings,
  IconLogout,
} from '@tabler/icons-react';
import {
  Box,
  Flex,
  Text,
  Grid,
  Badge,
  Button,
  VStack,
  HStack,
  Spinner,
  Icon,
  Center,
  Avatar,
  useColorModeValue,
  Skeleton,
  SkeletonText,
  Circle,
} from '@chakra-ui/react';

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
function formatDateFR() {
  const d = new Date();
  const s = d.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Libreville',
  });
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function formatTime(dateStr?: string) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Libreville',
  });
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

function calcProPerso(tasks: any[]) {
  if (!tasks.length) return { pro: 70, perso: 30 };
  const pro = tasks.filter((t) =>
    ['travail', 'finances'].includes(t.sphere || 'travail')
  ).length;
  const pct = Math.round((pro / tasks.length) * 100);
  return { pro: pct, perso: 100 - pct };
}

type FocusItem =
  | { type: 'task'; data: any }
  | { type: 'reminder'; data: any }
  | { type: 'decision'; data: any }
  | { type: 'none'; data: null };

function pickFocusItem(tasks: any[], reminders: any[], decisions: any[]): FocusItem {
  const priorityTask = tasks.find((t) => t.priority === 'high' && t.status !== 'done');
  if (priorityTask) return { type: 'task', data: priorityTask };

  const urgentReminder = reminders.find((r) => r.priority === 'high');
  if (urgentReminder) return { type: 'reminder', data: urgentReminder };

  const firstDecision = decisions[0];
  if (firstDecision) return { type: 'decision', data: firstDecision };

  return { type: 'none', data: null };
}

function getWeatherIcon(condition: string) {
  const c = condition?.toLowerCase() || '';
  if (c.includes('pluie') || c.includes('rain')) return IconCloudRain;
  if (c.includes('neige') || c.includes('snow')) return IconCloudSnow;
  if (c.includes('nuage') || c.includes('cloud')) return IconCloud;
  return IconSunWeather;
}

// ─────────────────────────────────────────────
// COMPOSANT PRINCIPAL
// ─────────────────────────────────────────────
export default function DashboardPage() {
  const router = useRouter();

  // ── Couleurs dynamiques (clair/sombre) ──
  const bgPrimary = useColorModeValue('gray.50', 'gray.900');
  const cardBg = useColorModeValue('white', 'gray.800');
  const textColor = useColorModeValue('gray.800', 'white');
  const textSecondary = useColorModeValue('gray.600', 'gray.400');
  const accentColor = useColorModeValue('green.500', 'green.300');

  // ── États ──
  const [loading, setLoading] = useState(true);
  const [tenant, setTenant] = useState<any>(null);
  const [todayAppts, setTodayAppts] = useState<any[]>([]);
  const [todayTasks, setTodayTasks] = useState<any[]>([]);
  const [urgentCount, setUrgentCount] = useState(0);
  const [objectifsPct, setObjectifsPct] = useState(0);
  const [decisionCount, setDecisionCount] = useState(0);
  const [focusItem, setFocusItem] = useState<FocusItem>({ type: 'none', data: null });
  const [weather, setWeather] = useState<any>(null);

  // ── Chargement des données ──
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      // Simulation de données (remplacée par Supabase plus tard)
      // Ici on simule un délai pour voir le squelette
      await new Promise(resolve => setTimeout(resolve, 800));

      // Données simulées
      const mockTenant = {
        id: '1',
        owner_name: 'Elijah ONDO',
        owner_civilite: 'Monsieur',
      };

      const mockAppts = [
        { id: 1, title: 'Réunion équipe', start_at: new Date().toISOString() },
        { id: 2, title: 'Appel client', start_at: new Date().toISOString() },
      ];

      const mockTasks = [
        { id: 1, title: 'Finaliser rapport', sphere: 'travail', priority: 'high', status: 'pending', due_date: new Date().toISOString() },
        { id: 2, title: 'Préparer présentation', sphere: 'travail', priority: 'medium', status: 'pending', due_date: new Date().toISOString() },
        { id: 3, title: 'Appel médecin', sphere: 'perso', priority: 'medium', status: 'pending', due_date: new Date().toISOString() },
      ];

      const mockReminders = [
        { id: 1, title: 'Rappel réunion', priority: 'high', remind_at: new Date().toISOString() },
      ];

      const mockDecisions = [
        { id: 1, title: 'Valider budget Q4', status: 'pending' },
        { id: 2, title: 'Choisir fournisseur', status: 'pending' },
      ];

      const mockWeather = {
        current: { temp_c: 28, condition: { text: 'Ensoleillé' } },
        name: 'Libreville',
      };

      setTenant(mockTenant);
      setTodayAppts(mockAppts);
      setTodayTasks(mockTasks);
      setUrgentCount(mockReminders.filter((r: any) => r.priority === 'high').length);
      setDecisionCount(mockDecisions.length);
      setWeather(mockWeather);
      setObjectifsPct(65);
      setFocusItem(pickFocusItem(mockTasks, mockReminders, mockDecisions));

    } catch (err) {
      console.error('Dashboard error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // ── Calculs ──
  const greeting = getGreeting();
  const civility = tenant?.owner_civilite === 'Madame' ? 'Mme' : 'M.';
  const lastName =
    (tenant?.owner_name || '').trim().split(/\s+/).pop()?.toUpperCase() || '';
  const missionsCount = todayTasks.length + todayAppts.length;
  const { pro, perso } = calcProPerso(todayTasks);

  const weatherTemp = weather?.current?.temp_c || weather?.main?.temp || 23;
  const weatherCondition =
    weather?.current?.condition?.text ||
    weather?.weather?.[0]?.description ||
    'Ensoleillé';
  const weatherCity = weather?.name || 'Libreville';
  const WeatherIcon = getWeatherIcon(weatherCondition);

  // ── Affichage chargement ──
  if (loading) {
    return (
      <Center minH="100dvh" bg={bgPrimary}>
        <VStack spacing={6}>
          <Spinner size="xl" color={accentColor} thickness="3px" />
          <Text fontSize="sm" color={textSecondary}>Chargement de votre espace...</Text>
        </VStack>
      </Center>
    );
  }

  return (
    <Box minH="100dvh" bg={bgPrimary} display="flex" justifyContent="center">
      <Box w="100%" maxW="430px" fontFamily="body" color={textColor} pb="100px">

        {/* ── TOP BAR ── */}
        <Flex align="center" justify="space-between" px="20px" py="16px">
          <Text
            fontSize="15px"
            fontWeight="700"
            letterSpacing="0.08em"
            color={textColor}
            bgGradient="linear(to-r, green.500, green.300)"
            bgClip="text"
          >
            AKOUM
          </Text>

          <HStack gap="12px">
            <Circle
              size="40px"
              bg="rgba(0,0,0,0.04)"
              cursor="pointer"
              transition="all 0.2s"
              _hover={{ bg: 'rgba(0,0,0,0.08)' }}
              onClick={() => router.push('/attention')}
              position="relative"
            >
              <Icon as={IconBell} boxSize="18px" color="gray.500" />
              <Circle
                size="8px"
                bg="red.500"
                position="absolute"
                top="8px"
                right="8px"
                border="2px solid"
                borderColor={bgPrimary}
              />
            </Circle>

            <Circle
              size="40px"
              bgGradient="linear(135deg, #108F3E, #F5A623)"
              cursor="pointer"
              transition="transform 0.2s"
              _hover={{ transform: 'scale(1.05)' }}
              onClick={() => router.push('/settings')}
            >
              <Icon as={IconUser} boxSize="20px" color="white" />
            </Circle>

            <Circle
              size="40px"
              bg="rgba(0,0,0,0.04)"
              cursor="pointer"
              transition="all 0.2s"
              _hover={{ bg: 'rgba(0,0,0,0.08)' }}
              onClick={() => alert('Menu latéral - à venir')}
            >
              <Icon as={IconMenu2} boxSize="18px" color="gray.500" />
            </Circle>
          </HStack>
        </Flex>

        {/* ── HEADER ── */}
        <Box px="20px" pt="8px" pb="24px">
          <HStack gap="8px" mb="10px">
            <Icon as={IconCalendar} boxSize="14px" color={accentColor} />
            <Text fontSize="12px" fontWeight="400" color={textSecondary}>
              {formatDateFR()} · {formatTime(new Date().toISOString())} · {weatherCity} {weatherTemp}°
            </Text>
          </HStack>

          <Flex align="flex-start" justify="space-between" gap="16px">
            <Box flex="1">
              <Text
                fontSize="22px"
                fontWeight="400"
                lineHeight="1.3"
                color={textSecondary}
              >
                {greeting},
              </Text>
              <Text
                fontSize="26px"
                fontWeight="700"
                lineHeight="1.2"
                color={textColor}
              >
                {civility} {lastName}
              </Text>
              <Text fontSize="14px" fontWeight="400" color={textSecondary} mt="4px">
                Ravi de vous revoir
              </Text>
            </Box>

            <Circle
              size="56px"
              bgGradient="linear(135deg, green.500, green.400)"
              cursor="pointer"
              boxShadow="0 8px 24px rgba(16,143,62,0.35)"
              transition="all 0.2s"
              _hover={{ transform: 'scale(1.05)', boxShadow: '0 12px 32px rgba(16,143,62,0.4)' }}
              _active={{ transform: 'scale(0.95)' }}
              onClick={() => router.push('/record')}
            >
              <Icon as={IconMicrophone} boxSize="24px" color="white" />
            </Circle>
          </Flex>
        </Box>

        {/* ── BLOC PRINCIPAL ── */}
        <Grid templateColumns="1.3fr 1fr" gap="12px" px="16px" pb="16px">
          <Box
            bgGradient="linear(160deg, #1AB550 0%, #108F3E 45%, #0A5F28 100%)"
            borderRadius="24px"
            p="22px"
            position="relative"
            overflow="hidden"
            boxShadow="0 12px 40px rgba(16,143,62,0.25)"
            minH="210px"
          >
            <Circle
              size="160px"
              bg="rgba(255,255,255,0.06)"
              position="absolute"
              right="-40px"
              bottom="-40px"
            />
            <Text
              fontSize="10px"
              fontWeight="600"
              letterSpacing="0.12em"
              textTransform="uppercase"
              color="rgba(255,255,255,0.75)"
              mb="12px"
            >
              Missions du jour
            </Text>
            <Text fontSize="48px" fontWeight="300" color="white" lineHeight="1" mb="4px">
              {missionsCount}
              <Text as="sup" fontSize="20px" color="rgba(255,255,255,0.7)" ml="4px">
                +
              </Text>
            </Text>
            <Text fontSize="13px" fontWeight="400" color="rgba(255,255,255,0.8)" mb="18px">
              en cours aujourd'hui
            </Text>

            <VStack gap="10px" align="stretch">
              <Flex align="center" gap="10px">
                <Text fontSize="10px" fontWeight="600" color="rgba(255,255,255,0.7)" minW="32px">
                  Pro
                </Text>
                <Box flex="1" h="6px" borderRadius="3px" bg="rgba(255,255,255,0.2)" overflow="hidden">
                  <Box h="100%" w={`${pro}%`} bg="white" borderRadius="3px" transition="width 0.6s ease" />
                </Box>
                <Text fontSize="10px" fontWeight="600" color="rgba(255,255,255,0.7)" minW="28px" textAlign="right">
                  {pro}%
                </Text>
              </Flex>
              <Flex align="center" gap="10px">
                <Text fontSize="10px" fontWeight="600" color="rgba(255,255,255,0.7)" minW="32px">
                  Perso
                </Text>
                <Box flex="1" h="6px" borderRadius="3px" bg="rgba(255,255,255,0.2)" overflow="hidden">
                  <Box h="100%" w={`${perso}%`} bg="#F5A623" borderRadius="3px" transition="width 0.6s ease" />
                </Box>
                <Text fontSize="10px" fontWeight="600" color="rgba(255,255,255,0.7)" minW="28px" textAlign="right">
                  {perso}%
                </Text>
              </Flex>
            </VStack>
          </Box>

          <VStack gap="12px">
            <Box
              bg={cardBg}
              borderRadius="24px"
              p="18px 16px"
              flex="1"
              w="100%"
              minH="96px"
              boxShadow="0 4px 16px rgba(0,0,0,0.04)"
              cursor="pointer"
              transition="all 0.2s"
              _hover={{ transform: 'translateY(-2px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
              onClick={() => router.push('/agenda')}
            >
              <Circle
                size="34px"
                bg="rgba(16,143,62,0.12)"
                mb="8px"
              >
                <Icon as={IconCalendar} boxSize="16px" color={accentColor} />
              </Circle>
              {todayAppts.length > 0 ? (
                <>
                  <Text fontSize="28px" fontWeight="700" lineHeight="1" color={textColor}>
                    {todayAppts.length}
                  </Text>
                  <Text fontSize="10px" fontWeight="500" color={textSecondary} letterSpacing="0.04em">
                    RDV aujourd'hui
                  </Text>
                </>
              ) : (
                <Text fontSize="13px" fontWeight="400" color={textSecondary}>
                  Aucun RDV
                </Text>
              )}
            </Box>

            <Box
              bg={cardBg}
              borderRadius="24px"
              p="18px 16px"
              flex="1"
              w="100%"
              minH="96px"
              boxShadow="0 4px 16px rgba(0,0,0,0.04)"
              cursor="pointer"
              transition="all 0.2s"
              _hover={{ transform: 'translateY(-2px)', boxShadow: '0 8px 24px rgba(0,0,0,0.08)' }}
              onClick={() => router.push('/attention')}
            >
              <Circle
                size="34px"
                bg="rgba(255,210,0,0.15)"
                mb="8px"
              >
                <Icon as={IconAlertCircle} boxSize="16px" color="orange.500" />
              </Circle>
              {urgentCount > 0 ? (
                <>
                  <Text fontSize="28px" fontWeight="700" lineHeight="1" color={textColor}>
                    {urgentCount}
                  </Text>
                  <Text fontSize="10px" fontWeight="500" color={textSecondary} letterSpacing="0.04em">
                    Urgents
                  </Text>
                </>
              ) : (
                <Text fontSize="13px" fontWeight="400" color={textSecondary}>
                  Aucun urgent
                </Text>
              )}
            </Box>
          </VStack>
        </Grid>

        {/* ── MINI METRICS ── */}
        <Grid templateColumns="1fr 1fr" gap="12px" px="16px" pb="16px">
          <Box
            bg={cardBg}
            borderRadius="24px"
            p="20px"
            boxShadow="0 4px 16px rgba(0,0,0,0.04)"
            minH="140px"
            transition="all 0.2s"
            _hover={{ transform: 'translateY(-2px)' }}
          >
            <Flex align="center" justify="space-between" mb="10px">
              <Text fontSize="10px" fontWeight="600" letterSpacing="0.08em" textTransform="uppercase" color="gray.500">
                Objectifs
              </Text>
              <Badge
                bg="rgba(16,143,62,0.10)"
                color={accentColor}
                fontSize="8px"
                fontWeight="700"
                px="10px"
                py="4px"
                borderRadius="8px"
              >
                Hebdo
              </Badge>
            </Flex>
            <Text fontSize="34px" fontWeight="700" lineHeight="1" color={textColor} mb="4px">
              {objectifsPct}%
            </Text>
            <Text fontSize="12px" fontWeight="400" color={textSecondary}>
              de la semaine atteints
            </Text>
            <Box h="5px" borderRadius="3px" bg="rgba(0,0,0,0.06)" overflow="hidden" mt="10px">
              <Box
                h="100%"
                w={`${objectifsPct}%`}
                bgGradient="linear(to-r, green.400, green.500)"
                borderRadius="3px"
                transition="width 0.8s ease"
              />
            </Box>
          </Box>

          <Box
            bg={cardBg}
            borderRadius="24px"
            p="20px"
            boxShadow="0 4px 16px rgba(0,0,0,0.04)"
            minH="140px"
            transition="all 0.2s"
            _hover={{ transform: 'translateY(-2px)' }}
          >
            <Flex align="center" justify="space-between" mb="10px">
              <Text fontSize="10px" fontWeight="600" letterSpacing="0.08em" textTransform="uppercase" color="gray.500">
                Alertes
              </Text>
              <Badge
                bg="rgba(255,210,0,0.12)"
                color="orange.600"
                fontSize="8px"
                fontWeight="700"
                px="10px"
                py="4px"
                borderRadius="8px"
              >
                Action
              </Badge>
            </Flex>
            <Text fontSize="34px" fontWeight="700" lineHeight="1" color={textColor} mb="4px">
              {decisionCount}
            </Text>
            <Text fontSize="12px" fontWeight="400" color={textSecondary}>
              décisions en attente
            </Text>
            <Box h="5px" borderRadius="3px" bg="rgba(0,0,0,0.06)" overflow="hidden" mt="10px">
              <Box
                h="100%"
                w={decisionCount > 0 ? '100%' : '0%'}
                bgGradient="linear(to-r, orange.400, orange.500)"
                borderRadius="3px"
                transition="width 0.8s ease"
              />
            </Box>
          </Box>
        </Grid>

        {/* ── FOCUS CARD ── */}
        {focusItem.type === 'none' ? (
          <Box
            mx="16px"
            mb="16px"
            bg={cardBg}
            borderRadius="24px"
            p="32px 24px"
            boxShadow="0 4px 16px rgba(0,0,0,0.04)"
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            minH="180px"
          >
            <Circle size="72px" bg="rgba(16,143,62,0.08)" mb="16px">
              <Icon as={IconCircleCheck} boxSize="36px" color={accentColor} />
            </Circle>
            <Text fontSize="18px" fontWeight="600" color={textColor} mb="6px">
              Journée dégagée
            </Text>
            <Text fontSize="14px" fontWeight="400" color={textSecondary} textAlign="center" maxW="260px">
              Aucune mission prioritaire pour aujourd'hui
            </Text>
          </Box>
        ) : (
          <Box
            mx="16px"
            mb="16px"
            bg={cardBg}
            borderRadius="24px"
            p="24px"
            boxShadow="0 4px 16px rgba(0,0,0,0.04)"
            position="relative"
            overflow="hidden"
            borderLeft="4px solid"
            borderColor={
              focusItem.type === 'decision'
                ? 'red.400'
                : focusItem.type === 'reminder'
                  ? 'orange.400'
                  : 'green.400'
            }
          >
            <Flex align="center" justify="space-between" mb="14px">
              <Text fontSize="10px" fontWeight="700" letterSpacing="0.1em" textTransform="uppercase" color="gray.500">
                {focusItem.type === 'reminder'
                  ? 'Rappel urgent'
                  : focusItem.type === 'decision'
                    ? 'Décision en attente'
                    : 'Focus du jour'}
              </Text>
              <Badge
                bg={
                  focusItem.type === 'decision'
                    ? 'rgba(220,38,38,0.10)'
                    : focusItem.type === 'reminder'
                      ? 'rgba(255,210,0,0.15)'
                      : 'rgba(16,143,62,0.10)'
                }
                color={
                  focusItem.type === 'decision'
                    ? 'red.600'
                    : focusItem.type === 'reminder'
                      ? 'orange.600'
                      : 'green.600'
                }
                fontSize="8px"
                fontWeight="700"
                px="12px"
                py="4px"
                borderRadius="8px"
              >
                {focusItem.type === 'task'
                  ? 'Impact élevé'
                  : focusItem.type === 'decision'
                    ? 'Action requise'
                    : 'À traiter'}
              </Badge>
            </Flex>

            {focusItem.type === 'task' && (
              <>
                <Text fontSize="17px" fontWeight="600" color={textColor} lineHeight="1.3" mb="6px">
                  {focusItem.data.title}
                </Text>
                <Text fontSize="13px" fontWeight="400" color={textSecondary} mb="18px">
                  {focusItem.data.sphere || 'Travail'} ·{' '}
                  {focusItem.data.due_date
                    ? new Date(focusItem.data.due_date).toLocaleDateString('fr-FR', {
                        day: 'numeric',
                        month: 'short',
                      })
                    : "Aujourd'hui"}
                </Text>
              </>
            )}

            {focusItem.type === 'reminder' && (
              <>
                <Text fontSize="17px" fontWeight="600" color={textColor} lineHeight="1.3" mb="6px">
                  {focusItem.data.title || focusItem.data.message || 'Rappel'}
                </Text>
                <Text fontSize="13px" fontWeight="400" color={textSecondary} mb="18px">
                  {focusItem.data.remind_at
                    ? new Date(focusItem.data.remind_at).toLocaleTimeString('fr-FR', {
                        hour: '2-digit',
                        minute: '2-digit',
                        timeZone: 'Africa/Libreville',
                      })
                    : "Aujourd'hui"}
                </Text>
              </>
            )}

            {focusItem.type === 'decision' && (
              <>
                <Text fontSize="17px" fontWeight="600" color={textColor} lineHeight="1.3" mb="6px">
                  {focusItem.data.title || focusItem.data.description || 'Décision à valider'}
                </Text>
                <Text fontSize="13px" fontWeight="400" color={textSecondary} mb="18px">
                  En attente de votre validation
                </Text>
              </>
            )}

            <Button
              w="100%"
              h="52px"
              bgGradient="linear(to-r, green.500, green.400)"
              color="white"
              borderRadius="14px"
              fontSize="14px"
              fontWeight="600"
              fontFamily="body"
              border="none"
              _hover={{ bgGradient: 'linear(to-r, green.600, green.500)' }}
              _active={{ transform: 'scale(0.97)' }}
              transition="all 0.2s"
              boxShadow="0 4px 16px rgba(16,143,62,0.3)"
              onClick={() =>
                router.push(
                  focusItem.type === 'reminder'
                    ? '/attention'
                    : focusItem.type === 'decision'
                      ? '/treat'
                      : '/agenda'
                )
              }
            >
              <HStack gap="10px" justify="center">
                <Icon as={IconBolt} boxSize="18px" />
                <Text>Traiter maintenant</Text>
              </HStack>
            </Button>
          </Box>
        )}

      </Box>
    </Box>
  );
}