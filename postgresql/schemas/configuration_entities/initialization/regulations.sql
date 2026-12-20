-- 
-- Regulation configuration entity initialization script
-- -------------------------------------------------------

INSERT INTO configuration_entities.configurations (id, description, json)
     VALUES ('regulations', 'Application regulations', '
{
    
    "internal": {
		"state": {
	        "_description": "The minimum application version allowed to run.",
	        "minimumApplicationVersionCode": 1,
	        "minimumApplicationVersionName": "0.0.1"
		},
		"authentication": {
	        "_description": "Lifetime of a user token (5184000000ms = 60 days)",
	        "userTokenLifetimeMs": "5184000000"
		}
    },

    "userAccount": {
        "_description": "Minimum time interval to change a user name",
        "changeUserNameMinimumInterval": "5184000000"
    }

}
')
         ON CONFLICT (id) DO UPDATE 
        SET description = excluded.description, json = excluded.json;
