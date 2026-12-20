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

const EmployeeAgreementSnippet = () => {
  return (
    <Container>
      <Card variant="outlined">
        <CardContent>
          <Typography
            variant="h5"
            component="div"
            gutterBottom
          >
            CONTRACT FOR STAFFING SERVICES
          </Typography>

          <Typography
            variant="body1"
            paragraph
          >
            This Contract for Staffing Services (the "Agreement") is made between Employer and
            easyJOBFILL Recruiting Network, effective upon account activation and continuing until
            canceled by either party.
          </Typography>

          <Typography
            variant="h6"
            component="div"
            gutterBottom
          >
            BACKGROUND
          </Typography>
          <Typography
            variant="body1"
            paragraph
          >
            WHEREAS Employer desires to engage easyJOBFILL to provide staffing services, including
            screening, recruiting, interviewing, and submitting suitable job candidates to Employer.
          </Typography>
          <Typography
            variant="body1"
            paragraph
          >
            WHEREAS easyJOBFILL is willing to provide staffing services to Employer in accordance
            with the terms and conditions set forth in this Agreement.
          </Typography>
          <Typography
            variant="body1"
            paragraph
          >
            NOW, THEREFORE, in consideration of the mutual promises and covenants contained herein,
            the parties agree as follows:
          </Typography>

          <Divider style={{ margin: '20px 0' }} />

          <List>
            <ListItem alignItems="flex-start">
              <ListItemText
                primary="1. SERVICES"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    Under this Agreement, easyJOBFILL will provide staffing services to Employer
                    that includes screening, recruiting, interviewing, and submitting suitable job
                    candidates to Employer.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="2. PLACEMENT FEE & ENGAGEMENT FEE"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    <Typography
                      variant="body2"
                      paragraph
                    >
                      In return for the services provided by easyJOBFILL, Employer may choose one of
                      the following fee options within the platform for each job posting:
                    </Typography>
                    <ul>
                      <li>
                        <Typography variant="body2">
                          <strong>Option 1:</strong> 10% of the annualized salary contingent on
                          candidate starting the job (reporting on first day).
                        </Typography>
                      </li>
                      <li>
                        <Typography variant="body2">
                          <strong>Option 2:</strong> 15% of the annualized salary contingent on 30
                          calendar days employed.
                        </Typography>
                      </li>
                      <li>
                        <Typography variant="body2">
                          <strong>Option 3:</strong> 20% of the annualized salary contingent on 60
                          calendar days employed.
                        </Typography>
                      </li>
                      <li>
                        <Typography variant="body2">
                          <strong>Option 4:</strong> 25% of the annualized salary contingent on 90
                          calendar days employed.
                        </Typography>
                      </li>
                      <li>
                        <Typography variant="body2">
                          <strong>Option 5:</strong> For Contract or Contingent Labor needs, please
                          email <a href="mailto:support@easyjobfill.com">support@easyjobfill.com</a>
                        </Typography>
                      </li>
                      <li>
                        <Typography variant="body2">
                          <strong>Option 6:</strong> Alternate payment terms may be approved
                          periodically, and discounts may be available based on the number of jobs
                          your company posts to the site or how long your company has been a client.
                          The fee and contingency options 1–4 are believed to be competitive to
                          attract our independent contractors to work your positions and alternative
                          requests are discouraged. To request alternate terms approval, please
                          email <a href="mailto:support@easyjobfill.com">support@easyjobfill.com</a>
                          .
                        </Typography>
                      </li>
                    </ul>
                    <Typography
                      variant="body2"
                      paragraph
                    >
                      All fees are based on the annualized 1st year salary of the employee. The fee
                      is calculated based on the accepted offer.
                    </Typography>
                    <Typography
                      variant="body2"
                      paragraph
                    >
                      <strong>CONTINGENT ENGAGEMENT FEE:</strong> The employer agrees to pay
                      easyJOBFILL a $1000 engagement fee when putting a job on hold or filling it
                      from another source, provided they have received at least one candidate
                      submission while the job is in open status (if the employer closes the job
                      before the 1st submission then no engagement fee will be due).
                    </Typography>
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="3. PAYMENT TERMS AND REPLACEMENT"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    <Typography
                      variant="body2"
                      paragraph
                    >
                      Employer agrees to provide reasonable updates on candidates provided by
                      easyJOBFILL and an immediate notification when a candidate is hired.
                    </Typography>
                    <Typography
                      variant="body2"
                      paragraph
                    >
                      Invoices will be generated and sent within 1–3 days after a candidate has been
                      hired. Payment is due promptly, net 30 days of the invoice. Payments can be
                      made via check, ACH, or wire transfer. Late payments will accrue interest at a
                      rate of 1.5% per month or the highest rate allowable by law, whichever is
                      lower.
                    </Typography>
                    <Typography
                      variant="body2"
                      paragraph
                    >
                      For alternative payment terms, approval must be obtained in advance. Please
                      submit your requests to{' '}
                      <a href="mailto:support@easyjobfill.com">support@easyjobfill.com</a>.
                    </Typography>
                    <Typography
                      variant="body2"
                      paragraph
                    >
                      <strong>REPLACEMENT:</strong> If the selected contingency period is not met,
                      easyJOBFILL will replace the candidate for free, under the condition that the
                      employer notifies easyJOBFILL within 3 business days of the candidate’s
                      resignation or termination. Notifications should be sent to{' '}
                      <a href="mailto:support@easyjobfill.com">support@easyjobfill.com</a>. We
                      encourage you to also call <a href="tel:2602962821">260-296-2821</a> if you do
                      not receive confirmation within 24 hours.
                    </Typography>
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="4. CONFIDENTIALITY"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    Employer agrees to maintain the confidentiality of all information provided by
                    easyJOBFILL, including candidate resumes, personal information, and other
                    sensitive information.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="5. TERMINATION"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    Either party may terminate this Agreement upon written notice to the other
                    party, and all hire terms shall remain in effect for all submitted candidates
                    prior to termination.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="6. OWNERSHIP & CONTINGENT ASSIST FEE"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    easyJOBFILL will forfeit ownership of any candidate who has already applied or
                    has been added to the job pipeline within the last 90 days. If this occurs, the
                    Employer must notify easyJOBFILL within 3 business days, or a 5% fee of the
                    salary will be paid to easyJOBFILL as an assist if the candidate is hired.
                    Conversely, if a candidate becomes inactive or rejected for any reason and then
                    hires for this job or any other job from the Employer within 90 days of inactive
                    or rejected status, easyJOBFILL retains ownership, and the fee terms shall
                    apply.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="7. APPLICABLE LAW"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    This Agreement shall be governed by and construed in accordance with the laws of
                    the State of Indiana, without giving effect to any choice of law or conflict of
                    law provision or rule. Any legal action arising out of or relating to this
                    Agreement shall be brought in the State or Federal courts located in Wells
                    County, Bluffton, Indiana.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem alignItems="flex-start">
              <ListItemText
                primary="8. ENTIRE AGREEMENT"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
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
                primary="9. ACCEPTANCE"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    Upon activation of account, Employer agrees to the terms stated above.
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

export default EmployeeAgreementSnippet;
