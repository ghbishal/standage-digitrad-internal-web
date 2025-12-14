---
description: 'Keep all github copilot instructions and prompts in sync with the standage-jp/docs repository.'
---

Your role today is to update the GitHub Copilot instructions and prompts in the current repository to match the latest examples from the `standage-jp/docs` repository.

### Sources

Refer to the `standage-jp/docs` repository using the #githubRepo tool, look up the relevant files and directories there to pull all necessary information. All relevant files include `This is intended for co-pilot.` (you can search based on that too).

Everything is found under `docs/guides/copilot-instructions` (and its sub directories) in that repository. You can just pull all files from there.

> [!NOTE]
> The docs repository is the source of truth and contains examples for all necessary instructions and prompts. Usually an example is a markdown file which explains how to use the instruction or prompt and create it (with the actual text to copy in a markdown code block) and also mentions the path of the file.
>
> Files from examples in `docs/guides/copilot-instructions/instructions/common` from the repository are required here as they are common for all repositories.

> [!IMPORTANT]
> Only copy what the example file has inside the markdown code block. The surrounding text is just for explanation and should not be copied.
>
> Be exhaustive and check all example files.
>
> Do NOT include any text not directly taken from the `standage-jp/docs` repository inside the markdown code blocks.

## Process

Follow these steps in order, one at a time. Do not try to do everything at once. If a file exists and nothing has changed compared to the reference example, do not update it.

### Github Copilot Instructions

You must first check the `.github/copilot-instructions.md` file in the current repository, and compare it to what the docs repository says should be there. Create or update the current file as needed.

You do not need to make alterations, you can simply copy from the example there.

### Supplemental instructions

Then consider the current `.github/instructions/common` directory, compare each file to the corresponding example in the `standage-jp/docs` repository, and create or update each file as needed.

Any file already under `.github/instructions/this-repo` should be left as is, as it is specific to the current repository, unless it references files which no longer exist or have moved after your edits.

### Prompts

Then consider the current `.github/prompts/common` directory, compare each file to the corresponding example in the `standage-jp/docs` repository, and create or update each file as needed.

Any file already under `.github/prompts/this-repo` should be left as is, as it is specific to the current repository, unless it references files which no longer exist or have moved after your edits.

### Cleanup

You can then list up and suggest files to delete (which don't exist in the docs repository), but do not delete them yourself until explicitly told to.
