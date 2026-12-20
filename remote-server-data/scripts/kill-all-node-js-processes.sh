#!/usr/bin/env bash
# 
# File:
#     kill-all-node-js-processes.sh
# 
# Description:
#     Kill all NodeJS processes.
# 

sudo kill -9 $(ps aux | grep '/usr/bin/node' | awk '{print $2}')
