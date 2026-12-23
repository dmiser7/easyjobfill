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

const RecruiterAgreementSnippet = () => {
  return (
    <Container>
      <Card variant="outlined">
        <CardContent>
          <Typography
            variant="h5"
            component="div"
            gutterBottom
          >
            Independent Contractor Agreement
          </Typography>
          <Typography
            variant="body1"
            paragraph
          >
            This Independent Contractor Agreement (&ldquo;Agreement&rdquo;) is entered into by and
            between easyJOBFILL and the Independent Contractor Recruiter (&ldquo;Recruiter&rdquo;),
            effective upon account activation.
          </Typography>
          <Typography
            variant="body1"
            paragraph
          >
            <strong>Disclosure:</strong> This Agreement serves as a blanket agreement governing
            services performed for both easyJOBFILL and DLM Professional, as the two entities are
            affiliated and operate jointly for the purposes of recruitment services, client access,
            and platform functionality.
          </Typography>
          <Typography
            variant="body1"
            paragraph
          >
            This Agreement outlines the terms under which the Recruiter will provide recruitment
            services as an independent contractor. Commission rates correspond to the subscription
            level selected at the time each candidate is referred. All easyJOBFILL plans include DLM
            Professional client access.
          </Typography>

          <Divider style={{ margin: '20px 0' }} />
          <List>
            <ListItem>
              <ListItemText
                primary="1. Status of the Recruiter"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    The Recruiter is engaged as an independent contractor, not as an employee,
                    partner, or agent of easyJOBFILL or DLM Professional. Nothing in this Agreement
                    creates an employer&ndash;employee relationship, partnership, joint venture, or
                    agency.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem>
              <ListItemText
                primary="2. Obligations and Responsibilities of the Recruiter"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    The Recruiter agrees to:
                    <ul>
                      <li>
                        <strong>Professional Conduct</strong> &mdash; Provide services
                        professionally, in accordance with industry best practices and all
                        applicable laws, regulations, and ethical standards.
                      </li>
                      <li>
                        <strong>Accurate Representation</strong> &mdash; Avoid making false,
                        misleading, or unauthorized statements regarding services performed under
                        this Agreement.
                      </li>
                      <li>
                        <strong>Tax Responsibility</strong> &mdash; Assume full responsibility for
                        all taxes related to compensation received. Neither easyJOBFILL nor DLM
                        Professional will withhold taxes on the Recruiter&rsquo;s behalf.
                      </li>
                    </ul>
                  </Typography>
                }
              />
            </ListItem>

            <ListItem>
              <ListItemText
                primary="3. Compensation"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    The Recruiter will receive a commission for each candidate successfully placed,
                    based on the subscription level active at the time of candidate submission:
                    <ul>
                      <li>Starter Plan: 35%</li>
                      <li>Basic Plan: 45%</li>
                      <li>Semi-Pro Plan: 65%</li>
                      <li>Pro Plan: 85%</li>
                    </ul>
                    A commission is earned only when the candidate is hired, all contingencies are
                    satisfied, and payment has been received by easyJOBFILL or DLM Professional.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem>
              <ListItemText
                primary="4. Payment Procedure"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    Upon completion of the contingency period and confirmation of client payment,
                    the Recruiter will be paid via check or ACH direct deposit within two (2)
                    business days, provided all conditions are met. ACH deposits may be made to
                    checking or savings accounts. Payment is contingent upon the Company first
                    receiving payment from the client and is guaranteed only to the extent of the
                    client&rsquo;s ability to pay.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem>
              <ListItemText
                primary="5. Candidate Ownership"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    Candidate ownership for employer job postings is valid for 90 days. For Search
                    Firm clients and DLM Pro Legacy clients or partners, ownership terms may vary
                    according to individual client agreements. These terms will be provided upon
                    request.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem>
              <ListItemText
                primary="6. NDA & Ethics"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    A Non-Disclosure Agreement (NDA) will be enforced to protect confidential
                    information exchanged through easyJOBFILL and DLM Professional. All parties must
                    maintain confidentiality and uphold the highest standards of integrity,
                    transparency, and fairness. The Recruiter agrees not to solicit clients of
                    easyJOBFILL, DLM Professional, or Search Firm partners for one (1) year following
                    account deactivation.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem>
              <ListItemText
                primary="7. Indemnification"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    The Recruiter shall indemnify and hold harmless easyJOBFILL, DLM Professional,
                    and their affiliates from any claims, damages, liabilities, or expenses arising
                    from inaccuracies, misrepresentations, or unauthorized statements made to third
                    parties.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem>
              <ListItemText
                primary="8. Start-Up and Termination"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    Subscription fees for easyJOBFILL plans are processed securely through Stripe for
                    payment protection. All plans are set to auto-renew by default.
                    <br />
                    <br />
                    Plans may be canceled at any time; however, no refunds will be issued for any
                    portion of the current billing cycle. Canceling a paid plan will only stop future
                    renewals, and the Recruiter will retain access through the end of the paid period.
                    <br />
                    <br />
                    Either party may terminate this Agreement at any time, for any reason, by
                    providing written notice to the other party.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem>
              <ListItemText
                primary="9. Governing Law"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    This Agreement is governed by the laws of the State of Indiana, without regard to
                    conflict-of-law principles.
                  </Typography>
                }
              />
            </ListItem>

            <ListItem>
              <ListItemText
                primary="10. Entire Agreement"
                secondary={
                  <Typography
                    variant="body2"
                    component="div"
                  >
                    This Agreement constitutes the entire understanding between easyJOBFILL, DLM
                    Professional, and the Recruiter regarding the subject matter herein and
                    supersedes all prior or contemporaneous agreements or discussions.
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

export default RecruiterAgreementSnippet;
