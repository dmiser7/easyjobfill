-- 
-- Resource_validation configuration entity initialization script
-- -------------------------------------------------------

INSERT INTO configuration_entities.configurations (id, description, json)
     VALUES ('resource_validation', 'Resource_validation configurations', '
{

    "user": {
        "nameValidCharactersRegex": "[a-z0-9_]*",
        "nameMinimumLength": 4,
        "nameMaximumLength": 30,
        "passwordValidCharactersRegex": "[a-zA-Z0-9@%+\\\\/''!#$^?;:,(){}\\[\\]~`\\-_.]*",
        "passwordSpecialCharactersRegex": "[@%+\\\\/''!#$^?;:,(){}\\[\\]~`\\-_.]",
        "passwordMinimumLength": 4,
        "passwordMaximumLength": 24
    },

    "textEntities": {
        "_description": "Words not allowed in any text entity",
        "primaryUnallowedWords": "",
        "_description": "Words not allowed in less primitive text entities such as a user name",
        "secondaryUnallowedWords": ""
    }

}
')
         ON CONFLICT (id) DO UPDATE 
        SET description = excluded.description, json = excluded.json;
