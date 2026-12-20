import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Grid from '@mui/material/Unstable_Grid2';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';

const teamMembers = [
  {
    img: '/assets/images/team/Darrin.png',
    name: 'Darrin Miser',
    position: 'Founder & CEO',
    description:
      'Darrin is a seasoned entrepreneur and recruiting industry thought leader with hands-on experience. In addition to leading his company, he has authored several books and is an active member of the Indiana business community.',
  },
  {
    img: '/assets/images/team/Aaron.png',
    name: 'Aaron Stahl',
    position: 'Vice President',
    description:
      'Aaron oversees operations and client care at DLM Professional, leveraging his extensive background in operations and relationship management. He is a University of Kentucky graduate and lives in Louisville, KY.',
  },
  {
    img: '/assets/images/team/Cindy.png',
    name: 'Cindy-Anne Lewis',
    position: 'Investor Relations',
    description:
      'Cindy-Anne brings a proven track record in global market expansion across America. She specialises in ROI-driven brand strategy, demand generation, and marketing automation to accelerate business growth.',
  },
];

export const MarketingTeam = () => (
  <Box
    component="section"
    id="team"
    sx={{
      py: { xs: 8, md: 11 },
      backgroundColor: 'background.paper',
      scrollMarginTop: 96,
    }}
  >
    <Container maxWidth="lg">
      <Stack
        spacing={2}
        alignItems="center"
        sx={{ textAlign: 'center', mb: { xs: 5, md: 6 }, maxWidth: 720, mx: 'auto' }}
      >
        <Typography
          variant="overline"
          sx={{ color: 'primary.main', fontWeight: 700, letterSpacing: 1 }}
        >
          MEET THE TEAM
        </Typography>
        <Typography
          variant="h2"
          sx={{
            fontFamily: "'Plus Jakarta Sans', sans-serif",
            fontWeight: 800,
            fontSize: { xs: '2rem', md: '2.75rem' },
            color: 'brand.main',
            letterSpacing: '-0.02em',
            lineHeight: 1.15,
          }}
        >
          The people behind easyJOBFILL.
        </Typography>
        <Typography
          variant="body1"
          sx={{ color: 'text.secondary', fontSize: { xs: '1rem', md: '1.1rem' }, maxWidth: 560 }}
        >
          Decades of recruiting and operations experience, focused on building a
          better way to place candidates and grow businesses.
        </Typography>
      </Stack>

      <Grid
        container
        spacing={4}
        alignItems="stretch"
        justifyContent="center"
      >
        {teamMembers.map((member) => (
          <Grid
            xs={12}
            sm={6}
            md={4}
            key={member.name}
            sx={{ display: 'flex' }}
          >
            <Stack
              spacing={2.5}
              alignItems="center"
              sx={{
                flex: 1,
                p: { xs: 3, md: 4 },
                borderRadius: 3,
                backgroundColor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                textAlign: 'center',
                transition: (theme) =>
                  theme.transitions.create(['transform', 'box-shadow'], {
                    duration: 200,
                  }),
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 16px 40px rgba(15, 23, 42, 0.10)',
                },
              }}
            >
              <Box
                sx={{
                  width: 160,
                  height: 160,
                  borderRadius: '50%',
                  overflow: 'hidden',
                  flexShrink: 0,
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.10)',
                }}
              >
                <Box
                  alt={member.name}
                  component="img"
                  src={member.img}
                  sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </Box>
              <Stack
                spacing={0.5}
                alignItems="center"
              >
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontWeight: 700,
                    color: 'brand.main',
                  }}
                >
                  {member.name}
                </Typography>
                <Typography
                  variant="overline"
                  sx={{
                    color: 'accent.dark',
                    fontWeight: 600,
                    letterSpacing: 0.5,
                  }}
                >
                  {member.position}
                </Typography>
              </Stack>
              <Typography
                variant="body2"
                sx={{ color: 'text.secondary', lineHeight: 1.65 }}
              >
                {member.description}
              </Typography>
            </Stack>
          </Grid>
        ))}
      </Grid>
    </Container>
  </Box>
);
