import React from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Divider,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';

const SearchFirmAgreementSnippet = () => {
  return (
    <Container>
      <Card variant="outlined">
        <CardContent>
          <Typography variant="h5" component="div" gutterBottom>
            SPLIT AGREEMENT FOR SEARCH FIRM AND easyJOBFILL
          </Typography>

          <Typography variant="body1" paragraph>
            This Contract for split partnership (the "Agreement") is made between Search Firm and
            easyJOBFILL Recruiting Network, effective upon account activation and continuing until
            canceled by either party.
          </Typography>

          <Typography variant="h6" component="div" gutterBottom>
            BACKGROUND
          </Typography>
          <Typography variant="body1" paragraph>
            WHEREAS Search Firm desires to engage easyJOBFILL to provide staffing services,
            including screening, recruiting, interviewing, and submitting suitable job candidates to
            Search Firm.
          </Typography>
          <Typography variant="body1" paragraph>
            WHEREAS easyJOBFILL is willing to provide staffing services to Search Firm in accordance
            with the terms and conditions set forth in this Agreement.
          </Typography>
          <Typography variant="body1" paragraph>
            NOW, THEREFORE, in consideration of the mutual promises and covenants contained herein,
            the parties agree as follows:
          </Typography>

          <Divider style={{ margin: '20px 0' }} />

          <List>
            <ListItem alignItems="flex-start">
              <ListItemText
                primary="1. SERVICES"
                secondary={
                  <Typography variant="body2" component="div">
                    Under this Agreement, easyJOBFILL will provide staffing services to Search Firm
                    that includes screening, recruiting, interviewing, and submitting suitable job
                    candidates to Search Firm.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="2. FEES"
                secondary={
                  <Typography variant="body2" component="div">
                    <Typography variant="body2" paragraph>
                      In return for the services provided by easyJOBFILL, Search Firm agrees to
                      split the fee 50/50 for any successfully placed candidate provided by
                      easyJOBFILL.
                    </Typography>
                    <Typography variant="body2" paragraph>
                      Search Firm shall provide the exact fee terms and contingencies of the job
                      listings as well as the client’s name to easyJOBFILL (The client’s name may be
                      hidden from recruiters). Further, Search Firm agrees to provide reasonable
                      updates on candidates provided by easyJOBFILL and an immediate notification
                      when a candidate is hired. Upon payment, Search Firm agrees to provide
                      easyJOBFILL proof of payment amount.
                    </Typography>
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="3. PAYMENT TERMS UPON HIRE"
                secondary={
                  <Typography variant="body2" component="div">
                    Search Firm shall disclose their client's payment terms, and payment to
                    easyJOBFILL will be initiated within 2 business days after Search Firm has
                    received the payment from the client. Late payments will accrue interest at a
                    rate of 1.5% per month or the highest rate allowable by law, whichever is lower.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="4. CONFIDENTIALITY"
                secondary={
                  <Typography variant="body2" component="div">
                    Search Firm agrees to maintain the confidentiality of all information provided
                    by easyJOBFILL, including candidate resumes, personal information, and other
                    sensitive information.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="5. NDA & ETHICS"
                secondary={
                  <Typography variant="body2" component="div">
                    Both parties agree to enter into a mutual Non-Disclosure Agreement (NDA) to
                    ensure that any confidential information shared during our collaboration remains
                    secure and undisclosed to third parties. Furthermore, it's imperative that both
                    sides commit to upholding the highest standards of ethics, ensuring integrity,
                    transparency, and fairness are at the forefront of the partnership.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="6. TERMINATION"
                secondary={
                  <Typography variant="body2" component="div">
                    Either party may terminate this Agreement upon written notice to the other
                    party, and all hire terms shall remain in effect for all submitted candidates
                    prior to termination.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="7. CANDIDATE OWNERSHIP"
                secondary={
                  <Typography variant="body2" component="div">
                    easyJOBFILL receives the same candidate ownership as the search firm based on
                    their client(s) terms.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="8. APPLICABLE LAW"
                secondary={
                  <Typography variant="body2" component="div">
                    This Agreement shall be governed by and construed in accordance with the laws of
                    the State of Indiana, without giving effect to any choice of law or conflict of
                    law provision or rule. Any legal action arising out of or relating to this
                    Agreement shall be brought in the State or Federal courts located in Indiana.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="9. ENTIRE AGREEMENT"
                secondary={
                  <Typography variant="body2" component="div">
                    This Agreement constitutes the entire understanding between easyJOBFILL and
                    Employer and supersedes all prior negotiations, understandings, and agreements
                    between the parties, whether written or oral. This Agreement may not be amended
                    or modified except in writing signed by both parties.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="10. ACCEPTANCE"
                secondary={
                  <Typography variant="body2" component="div">
                    Upon account activation, Search Firm user agrees to the terms stated above.
                  </Typography>
                }
              />
            </ListItem>
          </List>
        </CardContent>
      </Card>
    </Container>
  );
};

export default SearchFirmAgreementSnippet;
