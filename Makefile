# Runs FlowMind in Docker. The API key is read from .env when the container starts.
IMAGE ?= flowmind
NAME  ?= flowmind
PORT  ?= 8080
# 127.0.0.1 = this computer only. Use BIND=0.0.0.0 to open it to the network.
BIND  ?= 127.0.0.1

.DEFAULT_GOAL := help
.PHONY: help build up down restart logs status clean

help: ## Show the commands
	@awk -F ':.*## ' '/^[a-z]+:.*## / { printf "  make %-9s %s\n", $$1, $$2 }' $(MAKEFILE_LIST)

build: ## Test the code and build the image
	docker build -t $(IMAGE) .

up: build .env ## Build and start the site
	@docker stop $(NAME) >/dev/null 2>&1 || true
	@docker rm $(NAME) >/dev/null 2>&1 || true
	docker run -d --name $(NAME) --restart unless-stopped \
		--env-file .env -e HOST=0.0.0.0 -e PORT=8787 \
		--read-only --cap-drop ALL --security-opt no-new-privileges \
		-p $(BIND):$(PORT):8787 $(IMAGE)
	@echo "FlowMind is on http://localhost:$(PORT)"

down: ## Stop and remove the container
	docker stop $(NAME)
	docker rm $(NAME)

restart: up ## Rebuild, then swap in the new version

logs: ## Follow the server log
	docker logs -f $(NAME)

status: ## Show whether it is running and healthy
	docker ps -a --filter name=^/$(NAME)$$

clean: ## Remove the container and the image
	-docker rm -f $(NAME)
	-docker rmi $(IMAGE)

.env:
	@echo "No .env file. Run: cp .env.example .env, then add AI_API_KEY" && exit 1
